<script setup>
import SocialLab from './SocialLab.vue';
import { browser } from '@jobs-vue/shell/browser';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { bt, getStored } from './business.js';
import { closeMediaPreview, removeSavedMedia, restoreMedia, savePickedMedia } from './business-media.js';
const props = defineProps({ id: { type: String, required: true } });
const draftKey = 'jobs.vue.demo.post-draft';
const profileKey = 'jobs.vue.demo.profile';
function validMedia(value) {
    return Boolean(value && typeof value === 'object' && 'key' in value && typeof value.key === 'string' &&
        'kind' in value && (value.kind === 'image' || value.kind === 'video'));
}
const storedDraft = getStored(draftKey, {});
const draft = ref({
    text: typeof storedDraft.text === 'string' ? storedDraft.text.slice(0, 500) : '',
    media: Array.isArray(storedDraft.media) ? storedDraft.media.filter(validMedia).slice(0, 9) : [],
});
const storedProfile = getStored(profileKey, {});
const profile = ref({
    nickname: typeof storedProfile.nickname === 'string' ? storedProfile.nickname : 'Jobs',
    gender: ['男', '女'].includes(storedProfile.gender ?? '') ? storedProfile.gender ?? '未设置' : '未设置',
    birthday: typeof storedProfile.birthday === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(storedProfile.birthday) ? storedProfile.birthday : '',
    avatar: validMedia(storedProfile.avatar) ? storedProfile.avatar : undefined,
});
const media = ref([]);
const avatar = ref();
const preview = ref();
const notice = ref('');
const error = ref(false);
const busy = ref(false);
const ready = ref(false);
let mounted = true;
const today = new Date();
const lastBirthday = [today.getFullYear(), today.getMonth() + 1, today.getDate()]
    .map(value => String(value).padStart(2, '0')).join('-');
function feedback(text, failed = false) {
    if (!mounted)
        return;
    notice.value = text;
    error.value = failed;
}
onMounted(async () => {
    try {
        if (props.id === 'JobsPostDraftDemoVC') {
            for (const item of draft.value.media ?? []) {
                const attachment = await restoreMedia(item);
                if (!attachment)
                    continue;
                if (mounted)
                    media.value.push(attachment);
                else
                    closeMediaPreview(attachment);
            }
        }
        if (props.id === 'LGOEditProfileDemoVC' && profile.value.avatar) {
            const attachment = await restoreMedia(profile.value.avatar);
            if (mounted)
                avatar.value = attachment;
            else
                closeMediaPreview(attachment);
        }
    }
    catch {
        feedback(bt('读取本地媒体失败'), true);
    }
    finally {
        if (mounted)
            ready.value = true;
    }
});
onUnmounted(() => {
    mounted = false;
    media.value.forEach(closeMediaPreview);
    closeMediaPreview(avatar.value);
});
function storeDraft(text = draft.value.text, attachments = media.value) {
    const data = { text, media: attachments.map(({ key, kind }) => ({ key, kind })) };
    browser.setStorageSync(draftKey, data);
    draft.value = data;
}
function saveDraft() {
    try {
        storeDraft();
        feedback(bt('草稿已保存'));
    }
    catch {
        feedback(bt('保存草稿失败'), true);
    }
}
function discardDraft(publish) {
    const current = media.value.slice();
    try {
        browser.removeStorageSync(draftKey);
        draft.value = { text: '', media: [] };
        media.value = [];
        preview.value = undefined;
        void Promise.allSettled(current.map(removeSavedMedia));
        feedback(bt(publish ? '已完成本地发布演示' : '草稿已清除'));
    }
    catch {
        feedback(bt('无法清除草稿'), true);
    }
}
function confirmDiscard() {
    browser.showModal({
        title: bt('清除草稿'),
        content: bt('清除文字和本次选择的附件？'),
        success: result => { if (result.confirm)
            discardDraft(false); },
    });
}
function chooseImages(count) {
    return new Promise((resolve, reject) => {
        browser.chooseImage({
            count,
            sourceType: ['album'],
            sizeType: ['compressed'],
            success: result => resolve(Array.isArray(result.tempFilePaths) ? result.tempFilePaths : [result.tempFilePaths]),
            fail: reject,
        });
    });
}
function chooseVideo() {
    return new Promise((resolve, reject) => {
        browser.chooseVideo({
            sourceType: ['album'],
            success: result => resolve([result.tempFilePath]),
            fail: reject,
        });
    });
}
function isPickerCanceled(cause) {
    return typeof cause === 'object' && cause !== null && 'errMsg' in cause && /cancel/i.test(String(cause.errMsg));
}
async function chooseDraftMedia(kind) {
    if (busy.value || media.value.length >= 9)
        return;
    busy.value = true;
    const added = [];
    try {
        const paths = await (kind === 'image' ? chooseImages(9 - media.value.length) : chooseVideo());
        for (const path of paths)
            added.push(await savePickedMedia(path, kind));
        if (!mounted) {
            await Promise.allSettled(added.map(removeSavedMedia));
            return;
        }
        const attachments = [...media.value, ...added].slice(0, 9);
        storeDraft(draft.value.text, attachments);
        media.value = attachments;
        feedback(bt('草稿已保存'));
    }
    catch (cause) {
        await Promise.allSettled(added.map(removeSavedMedia));
        if (!isPickerCanceled(cause))
            feedback(bt('无法保存所选媒体'), true);
    }
    finally {
        busy.value = false;
    }
}
function removeAttachment(attachment) {
    const attachments = media.value.filter(item => item.key !== attachment.key);
    try {
        storeDraft(draft.value.text, attachments);
        media.value = attachments;
        void removeSavedMedia(attachment).catch(() => { });
    }
    catch {
        feedback(bt('保存草稿失败'), true);
    }
}
function openAttachment(item) {
    if (item.kind === 'video') {
        preview.value = item;
        return;
    }
    browser.previewImage({ current: item.src, urls: media.value.filter(file => file.kind === 'image').map(file => file.src) });
}
function updateProfile(next) {
    browser.setStorageSync(profileKey, next);
    profile.value = next;
    feedback(bt('资料已保存'));
}
async function chooseAvatar() {
    if (busy.value)
        return;
    busy.value = true;
    let saved;
    try {
        const [path] = await chooseImages(1);
        if (!path)
            return;
        saved = await savePickedMedia(path, 'image');
        if (!mounted) {
            await removeSavedMedia(saved);
            return;
        }
        const previous = avatar.value;
        updateProfile({ ...profile.value, avatar: { key: saved.key, kind: saved.kind } });
        avatar.value = saved;
        if (previous)
            void removeSavedMedia(previous).catch(() => { });
    }
    catch (cause) {
        if (saved)
            await removeSavedMedia(saved).catch(() => { });
        if (!isPickerCanceled(cause))
            feedback(bt('无法保存所选媒体'), true);
    }
    finally {
        busy.value = false;
    }
}
function changeGender() {
    const genders = ['男', '女', '未设置'];
    browser.showActionSheet({
        itemList: genders.map(item => bt(item)),
        success: result => {
            const gender = genders[result.tapIndex];
            if (!gender)
                return;
            try {
                updateProfile({ ...profile.value, gender });
            }
            catch {
                feedback(bt('保存资料失败'), true);
            }
        },
    });
}
function dateChanged(event) {
    try {
        updateProfile({ ...profile.value, birthday: String(event.detail.value) });
    }
    catch {
        feedback(bt('保存资料失败'), true);
    }
}
const authVariant = ref('rail');
const authMode = ref('login');
const username = ref('');
const password = ref('');
const confirmPassword = ref('');
const showPassword = ref(false);
const session = ref('');
const users = new Map();
const titles = { login: '登录', register: '注册', reset: '重置密码' };
const submitTitle = computed(() => bt(titles[authMode.value]));
function changeAuthMode(mode) {
    browser.hideKeyboard();
    authMode.value = mode;
    notice.value = '';
    password.value = '';
    confirmPassword.value = '';
    showPassword.value = false;
}
function submitAuth() {
    const account = username.value.trim();
    const secret = password.value;
    if (!account || secret.length < 6) {
        feedback(bt('请输入账号和至少 6 位密码'), true);
        return;
    }
    if (authMode.value !== 'login' && secret !== confirmPassword.value) {
        feedback(bt('两次密码输入不一致'), true);
        return;
    }
    if (authMode.value === 'register') {
        if (users.has(account)) {
            feedback(bt('账号已存在'), true);
            return;
        }
        users.set(account, secret);
        changeAuthMode('login');
        feedback(bt('注册成功'));
        return;
    }
    if (authMode.value === 'reset') {
        if (!users.has(account)) {
            feedback(bt('请先注册该演示账号'), true);
            return;
        }
        users.set(account, secret);
        changeAuthMode('login');
        feedback(bt('密码已更新'));
        return;
    }
    if (users.get(account) !== secret) {
        feedback(bt('账号或密码不正确'), true);
        return;
    }
    session.value = account;
    password.value = '';
    browser.hideKeyboard();
    feedback(bt('登录成功'));
}
</script>

<template>
  <div v-if="id === 'JobsPostDraftDemoVC'" class="lab">
    <textarea v-model="draft.text" class="business-textarea" :maxlength="500" :placeholder="bt('分享此刻的想法')" :disabled="!ready" />
    <span class="lab-caption count">{{ draft.text.length }}/500</span>
    <div v-if="media.length" class="attachment-grid">
      <div v-for="item in media" :key="item.key" class="attachment">
        <img v-if="item.kind === 'image'" :src="item.src" @click="openAttachment(item)" />
        <button v-else class="secondary clip-button" @click="openAttachment(item)">▶ {{ bt('视频') }}</button>
        <button class="attachment-remove secondary" :aria-label="bt('删除')" @click="removeAttachment(item)">×</button>
      </div>
    </div>
    <div class="lab-row">
      <button class="secondary" :disabled="!ready || busy || media.length >= 9" @click="chooseDraftMedia('image')">{{ bt('选择图片') }}</button>
      <button class="secondary" :disabled="!ready || busy || media.length >= 9" @click="chooseDraftMedia('video')">{{ bt('选择视频') }}</button>
    </div>
    <div class="lab-row">
      <button class="secondary" :disabled="!ready || busy" @click="saveDraft">{{ bt('保存草稿') }}</button>
      <button class="secondary" :disabled="!ready || busy" @click="confirmDiscard">{{ bt('清除草稿') }}</button>
      <button :disabled="!ready || busy || (!draft.text.trim() && !media.length)" @click="discardDraft(true)">{{ bt('发布') }}</button>
    </div>
    <div v-if="preview" class="business-overlay" @click.self="preview = undefined">
      <div class="lab-card media-viewer">
        <video :src="preview.src" controls autoplay />
        <button class="secondary" @click="preview = undefined">{{ bt('关闭') }}</button>
      </div>
    </div>
    <span v-if="notice" class="lab-caption" :class="{ 'lab-error': error }">{{ notice }}</span>
  </div>

  <div v-else-if="id === 'LGOEditProfileDemoVC'" class="lab">
    <div class="lab-card profile">
      <button class="secondary profile-row" :disabled="!ready || busy" @click="chooseAvatar">
        <span>{{ bt('头像') }}</span>
        <img v-if="avatar" class="profile-avatar" :src="avatar.src" />
        <span v-else class="lab-caption">{{ bt('选择图片') }} ›</span>
      </button>
      <button class="secondary profile-row" @click="feedback(bt('等级达到2级才能修改昵称'))">
        <span>{{ bt('昵称') }}</span><span class="lab-caption">{{ profile.nickname }} ›</span>
      </button>
      <button class="secondary profile-row" @click="changeGender">
        <span>{{ bt('性别') }}</span><span class="lab-caption">{{ bt(profile.gender) }} ›</span>
      </button>
      <BrowserPicker mode="date" :value="profile.birthday || lastBirthday" :end="lastBirthday" @change="dateChanged">
        <div class="profile-row profile-picker">
          <span>{{ bt('生日') }}</span><span class="lab-caption">{{ profile.birthday || bt('选择年月日') }} ›</span>
        </div>
      </BrowserPicker>
    </div>
    <span v-if="notice" class="lab-caption" :class="{ 'lab-error': error }">{{ notice }}</span>
  </div>

  <div v-else-if="id === 'JobsAppDoorDemoVC'" class="lab">
    <span class="lab-caption">{{ bt('使用示例账号和密码，离开页面后清除。') }}</span>
    <div class="lab-row">
      <button :class="{ secondary: authVariant !== 'rail' }" :aria-pressed="authVariant === 'rail'" @click="authVariant = 'rail'">{{ bt('侧轨布局') }}</button>
      <button :class="{ secondary: authVariant !== 'cards' }" :aria-pressed="authVariant === 'cards'" @click="authVariant = 'cards'">{{ bt('卡片布局') }}</button>
    </div>
    <div v-if="session" class="lab-card business-stack">
      <span class="lab-headline">{{ session }}</span>
      <button class="secondary" @click="session = ''; changeAuthMode('login')">{{ bt('退出登录') }}</button>
    </div>
    <div v-else class="lab-card auth-card" :class="{ 'auth-rail': authVariant === 'rail', 'auth-rail-left': authMode === 'register' }">
      <button v-if="authVariant === 'rail'" class="auth-switch" @click="changeAuthMode(authMode === 'login' ? 'register' : 'login')">
        {{ bt(authMode === 'login' ? '注册' : '登录') }}
      </button>
      <div :key="authVariant === 'cards' ? authMode : 'rail'" class="business-stack auth-content" :class="{ 'auth-slide': authVariant === 'cards' }">
        <span class="lab-headline">{{ submitTitle }}</span>
        <input v-model="username" autocomplete="off" :placeholder="bt('账号')" :maxlength="40" />
        <div class="password-row">
          <input v-model="password" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" :placeholder="bt('密码')" :maxlength="64" />
          <button class="secondary" @click="showPassword = !showPassword">{{ bt(showPassword ? '隐藏密码' : '显示密码') }}</button>
        </div>
        <input v-if="authMode !== 'login'" v-model="confirmPassword" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" :placeholder="bt('确认密码')" :maxlength="64" />
        <button @click="submitAuth">{{ submitTitle }}</button>
        <div v-if="authVariant === 'cards' || authMode === 'login'" class="lab-row">
          <button v-if="authVariant === 'cards'" class="secondary" @click="changeAuthMode(authMode === 'login' ? 'register' : 'login')">{{ bt(authMode === 'login' ? '注册' : '登录') }}</button>
          <button v-if="authMode === 'login'" class="secondary" @click="changeAuthMode('reset')">{{ bt('忘记密码') }}</button>
        </div>
      </div>
    </div>
    <span v-if="notice" class="lab-caption" :class="{ 'lab-error': error }">{{ notice }}</span>
  </div>

  <SocialLab v-else :id="id" />
</template>

<style src="../../lab.css"></style>
<style scoped>
.count { text-align: right; }
.business-textarea { height: 148px; }
.business-stack, .profile { display: flex; flex-direction: column; gap: 10px; }
.attachment-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.attachment { position: relative; height: 88px; }
.attachment image, .clip-button { width: 100%; height: 100%; border-radius: 8px; }
.lab .attachment-remove { position: absolute; top: 4px; right: 4px; min-height: 30px; width: 30px; padding: 0; line-height: 30px; }
.business-overlay { position: fixed; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center; padding: 16px; background: var(--overlay, #0008); }
.media-viewer { width: min(100%, 480px); }
.media-viewer video { width: 100%; height: 220px; margin-bottom: 8px; }
.lab .profile-row { display: flex; align-items: center; justify-content: space-between; width: 100%; text-align: left; color: var(--text, #17181b); border-bottom: 1px solid var(--border, #dadde4); }
.profile-picker { box-sizing: border-box; min-height: 44px; padding: 9px 12px; }
.profile-avatar { width: 44px; height: 44px; border-radius: 50%; }
.auth-card { position: relative; overflow: hidden; }
.auth-rail { padding-right: 68px; transition: padding .35s ease-in-out; }
.auth-rail-left { padding-left: 68px; padding-right: 14px; }
.lab .auth-switch { position: absolute; top: 10px; bottom: 10px; right: 10px; width: 46px; padding: 5px; transition: right .35s ease-in-out; }
.lab .auth-rail-left .auth-switch { right: calc(100% - 56px); }
.auth-content { min-width: 0; }
.auth-slide { animation: business-slide .28s ease-out; }
.password-row { display: flex; align-items: stretch; gap: 6px; }
.password-row input { flex: 1; min-width: 0; }
.password-row button { flex-shrink: 0; font-size: 13px; padding-left: 6px; padding-right: 6px; }
@keyframes business-slide { from { transform: translateX(36px); opacity: .3; } to { transform: translateX(0); opacity: 1; } }
</style>

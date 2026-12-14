<script setup>
import { browser } from '@jobs-vue/shell/browser';
import { getCurrentInstance, nextTick, onMounted, ref } from 'vue';
import JsBarcode from 'jsbarcode';
import createQRCode from 'qrcode-generator';
const component = getCurrentInstance()?.proxy;
const logo = new URL('static/jobs.png', document.baseURI).href;
const content = {
    plain: 'https://jobs.dev/hello',
    logo: 'https://www.google.com',
    barcode: 'JOBS-2025-10-18',
};
const errorText = ref('');
const qrSize = 180;
const barWidth = 260;
const barHeight = 100;
function renderQR(id, value, correction) {
    const code = createQRCode(0, correction);
    code.addData(value);
    code.make();
    const modules = code.getModuleCount();
    const unit = Math.floor(qrSize / (modules + 8));
    const offset = Math.floor((qrSize - unit * modules) / 2);
    const context = browser.createCanvasContext(id, component);
    if (!context) return;
    context.setFillStyle('#ffffff');
    context.fillRect(0, 0, qrSize, qrSize);
    context.setFillStyle('#000000');
    for (let row = 0; row < modules; row += 1) {
        for (let column = 0; column < modules; column += 1) {
            if (code.isDark(row, column))
                context.fillRect(offset + column * unit, offset + row * unit, unit, unit);
        }
    }
    context.draw();
}
function renderBarcode() {
    const output = {};
    JsBarcode(output, content.barcode, { format: 'CODE128' });
    const bits = output.encodings?.map(encoding => encoding.data).join('');
    if (!bits)
        throw new Error('条形码生成失败');
    const unit = (barWidth - 40) / bits.length;
    const context = browser.createCanvasContext('jobs-uni-barcode', component);
    if (!context) return;
    context.setFillStyle('#ffffff');
    context.fillRect(0, 0, barWidth, barHeight);
    context.setFillStyle('#000000');
    for (let index = 0; index < bits.length; index += 1) {
        if (bits[index] !== '1')
            continue;
        const start = Math.round(20 + index * unit);
        const end = Math.round(20 + (index + 1) * unit);
        context.fillRect(start, 6, end - start, 72);
    }
    context.setFontSize(13);
    context.setTextAlign('center');
    context.fillText(content.barcode, barWidth / 2, 94);
    context.draw();
}
onMounted(async () => {
    await nextTick();
    try {
        renderQR('jobs-uni-qr', content.plain, 'M');
        renderQR('jobs-uni-logo-qr', content.logo, 'H');
        renderBarcode();
    }
    catch (error) {
        errorText.value = error instanceof Error ? error.message : String(error);
    }
});
function copy(value) {
    browser.setClipboardData({
        data: value,
        fail: () => { errorText.value = '剪贴板暂不可用'; },
    });
}
</script>

<template>
  <div class="lab barcode-lab">
    <span v-if="errorText" class="lab-error">{{ errorText }}</span>
    <div class="lab-card symbol-card">
      <div class="symbol" role="button" tabindex="0" aria-label="复制二维码内容" @click="copy(content.plain)" @keydown.enter="copy(content.plain)">
        <canvas id="jobs-uni-qr" class="qr" />
      </div>
      <span>{{ content.plain }}</span>
    </div>
    <div class="lab-card symbol-card">
      <div class="symbol" role="button" tabindex="0" aria-label="复制带 Logo 的二维码内容" @click="copy(content.logo)" @keydown.enter="copy(content.logo)">
        <canvas id="jobs-uni-logo-qr" class="qr" />
        <img class="logo" :src="logo" alt="" />
      </div>
      <span>带中心 Logo 的二维码</span>
    </div>
    <div class="lab-card symbol-card">
      <div class="symbol" role="button" tabindex="0" aria-label="复制条形码内容" @click="copy(content.barcode)" @keydown.enter="copy(content.barcode)">
        <canvas id="jobs-uni-barcode" class="barcode" />
      </div>
      <span>Code128 条形码</span>
    </div>
  </div>
</template>

<style src="../../lab.css"></style>
<style scoped>
.symbol-card { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.symbol { position: relative; background: #fff; border-radius: 6px; cursor: pointer; }
.qr { width: 180px; height: 180px; }
.barcode { width: 260px; height: 100px; }
.logo {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 29px;
  height: 29px;
  padding: 3px;
  border-radius: 6px;
  background: #fff;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
</style>

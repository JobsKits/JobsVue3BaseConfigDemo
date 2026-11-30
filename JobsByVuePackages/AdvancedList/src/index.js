import { reactive } from 'vue';
export { default as JobsAdvancedList } from './JobsAdvancedList.vue';

export class JobsAdvancedListModel {
  entries = reactive([]);
  byEntries(entries) {
    this.entries.splice(0, this.entries.length, ...entries);
    return this;
  }
  byPinning(id, pinned) {
    const entry = this.entries.find(item => item.id === id);
    if (entry) entry.pinned = pinned;
    return this;
  }
  byDeleting(ids) {
    return this.byEntries(this.entries.filter(item => !ids.includes(item.id)));
  }
}
export class JobsAdvancedListConfig {
  checkboxes = true;
  longPress = true;
  grid = false;
  swipeActions;
  byCheckboxes(checkboxes) { this.checkboxes = checkboxes; return this; }
  byLongPress(longPress) { this.longPress = longPress; return this; }
  byGrid(grid) { this.grid = grid; return this; }
  bySwipeActions(swipeActions) { this.swipeActions = swipeActions; return this; }
}

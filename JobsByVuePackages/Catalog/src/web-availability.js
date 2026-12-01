export const legacyDemoRedirects = Object.freeze({
  JobsCoreDataDemoVC: 'IndexedDBDemo',
  FMDBDemoVC: 'IndexedDBDemo',
  JobsRealmDemoVC: 'IndexedDBDemo',
  WCDBDemoVC: 'IndexedDBDemo',
  ObjectBoxDemoVC: 'IndexedDBDemo',
  MoyaDemoVC: 'JobsNetworkingListDemoVC.requestAPI',
  AFDemoVC: 'JobsNetworkingListDemoVC.requestAPI',
  JobsTimerMgrDemoVC: 'TimerDemoVC',
  JobsSysProgressDemoVC: 'JobsProgressDemoVC',
  FTDashboadDemoVC: 'JobsProgressDemoVC',
  BRPickerDemoVC: 'JobsSwiftCalendarDemoVC',
  LunarDemoVC: 'JobsSwiftCalendarDemoVC',
  KeyboardDemoVC: 'UITextFieldDemoVC',
  JobsContextMenuDemoVC: 'FSPopoverDemoVC',
  SwiftEntryKitDemoVC: 'UIAlertDemoVC',
  SafetyPresentDemoVC: 'UIAlertDemoVC',
  UITableViewCellCornerDemoVC: 'EmptyTableViewDemoVC',
  JobsDouyinRefreshDemoVC: 'EmptyTableViewDemoVC',
  SkeletonViewDemoVC: 'EmptyTableViewDemoVC',
  JobsButtonCoverCellDemoListVC: 'EmptyTableViewDemoVC',
  'JobsButtonCoverCellDemoListVC.tableView': 'EmptyTableViewDemoVC',
  'JobsButtonCoverCellDemoListVC.collectionView': 'EmptyCollectionViewDemoVC',
  CoreTextLearningDemoVC: 'RichTextDemoVC',
  JobsTextDemoVC: 'RichTextDemoVC',
  JobsBulletTextDemoVC: 'RichTextDemoVC',
  UILabelScrollingDemoVC: 'RichTextDemoVC',
  JobsLabelBehaviorDemoVC: 'RichTextDemoVC',
  JobsInteractiveLabelDemoVC: 'RichTextDemoVC',
  JobsWalletDemoVC: 'JobsCardStackDemoVC',
  JobsButtonDemoVC: 'UIButtonDemoVC',
  UIButtonBackgroundColorDemoVC: 'UIButtonDemoVC',
  JobsControlEventsDemoVC: 'UIButtonDemoVC',
  JobsSwiftNumberStepperDemoVC: 'UIButtonDemoVC',
  AnimatedButtonNumberDemoVC: 'UIButtonDemoVC',
  AnimationEffectLabelDemoVC: 'UIButtonDemoVC',
  GKPhotoBrowserByTextureSwiftSupportDemoVC: 'GKPhotoBrowserByUIKitDemoVC',
});

const native = [
  'JobsARKitDemoVC', 'JobsDeviceGuardDemoVC', 'JobsSceneDelegateDemoVC', 'JobsMotionAppIconDemoVC',
  'JobsScreenshotTipsDemoVC', 'JobsScreenshotProtectionDemoVC', 'JobsWidgetDemoVC',
  'ComponentKitLikeKitchenSinkVC', 'UnityDemoVC', 'FlutterDemoVC', 'JobsDebugPanelDemoVC',
  'JobsSwiftPatchDemoVC', 'SwiftPackageManagerDemoVC',
];

const limited = [
  'JobsAppJumpDemoVC', 'JobsBluetoothDemoVC', 'JobsCoreMotionDemoVC', 'JobsLandscapeSwitchDemoVC',
  'HKLocalRecordVC', 'HKLiveVC', 'BaseWebViewDemoVC', 'LocalNotificationDemoVC',
];

const unpublished = [
  'JobsRustOCRDemoVC', 'JobsAudioRecorderDemoVC', 'JobsVoicePlaybackDemoVC',
  'JobsIconfontDemoListVC', 'JobsIconfontDemoListVC.remoteImage', 'JobsIconfontDemoListVC.reuse',
  'JobsIconfontDemoListVC.cache', 'JobsIconfontDemoListVC.iconFont', 'JobsIconfontDemoListVC.textFont',
  'XLSXDemoVC', 'PDFDemoVC', 'LottieDemoVC', 'LiveChatDemoVC',
  'LiveCommentDemoVC', 'BMPlayerDemoVC', 'PNPlayerDemoVC',
  'TransparentRegionVC', 'MosaicDemoListVC', 'MosaicDemoListVC.wholeImage', 'MosaicDemoListVC.brush',
  'JobsSaltedImageStoreDemoVC',
  'HomeLinkageDemoListVC', 'HomeLinkageDemoListVC.cashback', 'HomeLinkageDemoListVC.linkageMenu',
  'CashbackRootVC', 'JobsMarkdownDocumentsDemoVC',
];

const forbidden = ['YTKNetworkDemoVC.CONNECT', 'YTKNetworkDemoVC.TRACE'];

const hidden = new Map([
  ...native.map((id) => [id, 'native']),
  ...limited.map((id) => [id, 'limited']),
  ...unpublished.map((id) => [id, 'unpublished']),
  ...forbidden.map((id) => [id, 'forbidden']),
]);

export function getWebDisposition(id) {
  if (Object.hasOwn(legacyDemoRedirects, id)) return 'redirected';
  return hidden.get(id) ?? 'available';
}

export function canonicalDemoID(id) {
  return Object.hasOwn(legacyDemoRedirects, id) ? legacyDemoRedirects[id] : id;
}

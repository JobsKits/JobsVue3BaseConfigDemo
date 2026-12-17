const byKind = {
    timers: [
        'TimerDemoVC', 'JobsCountdownDemoVC', 'JobsCountdownLayerDemoVC',
        'JobsWorkerDemoVC', 'ClockDemoVC', 'JobsImageRotationDemoVC', 'JobsProgressDemoVC',
    ],
    input: ['JobsHandwritingDemoVC', 'JobsSwiftSearcherDemoVC'],
    contacts: ['JobsContactIndexDemoVC'],
    indexedDB: ['IndexedDBDemo'],
    mobileDB: ['JobsMobileDBDemo'],
    network: [
        'JobsNetworkingDemoVC', 'JobsWebSocketDemoVC', 'JobsNetworkingListDemoVC.requestAPI', 'JobsNetworkingListDemoVC.uploadFile',
        'JobsNetworkingListDemoVC.concurrentRequests', 'JobsNetworkingListDemoVC.downloadToLocal',
        'JobsNetworkingListDemoVC.generalRequest',
        'YTKNetworkDemoVC.GET', 'YTKNetworkDemoVC.POST', 'YTKNetworkDemoVC.PUT', 'YTKNetworkDemoVC.DELETE',
        'YTKNetworkDemoVC.PATCH', 'YTKNetworkDemoVC.HEAD', 'YTKNetworkDemoVC.OPTIONS',
    ],
    tools: [
        'JobsStringCompressionDemoVC', 'JobsClipboardCueDemoVC', 'JobsRandomNumberDemoVC',
        'SafeCodableDemoVC', 'SnowflakeDemoVC', 'PhotoAlbumDemoVC', 'JobsOpenDemoVC',
    ],
    examples: ['CNIDDemoVC', 'JobsSwiftCountryCodeCtrlDemoVC', 'JobsSwiftGraphicCaptchaDemoVC', 'PromiseKitDemoVC'],
    barcode: ['QRCodeDemoVC'],
    containers: [
        'JobsMicroApplicationDemoVC', 'JobsMultiSessionDemoVC', 'JobsMPaaSDemoVC', 'JobsSandboxDemoVC', 'JobsPWADemoVC',
    ],
    timingGames: [
        'TaskCenterComponentDemoVC', 'JobsMultiTimerTableDemoVC', 'LuckyWheelDemoVC', 'RedPacketRainDemoVC',
    ],
    moreControls: [
        'JobsLabelRotationDemoVC', 'JobsLongPressLikeDemoVC', 'SphereDemoVC', 'IrregularButtonDemoVC',
        'JobsDockingScrollDemoVC', 'TraitChangeDemoVC', 'SnapKitAnimationDemoVC', 'JobsNavigationDemoVC',
        'JobsViewPushDemoVC', 'SafetyPushDemoVC',
    ],
    business: [
        'JobsPostDraftDemoVC', 'LGOEditProfileDemoVC', 'JobsAppDoorDemoVC', 'MessageListDemoVC',
        'JobsSwiftCommentDemoVC', 'GKPhotoBrowserByUIKitDemoVC', 'JobsAvatarHistoryDemoVC',
    ],
    mediaGrid: ['JobsMediaGridDemoVC', 'JobsMediaGridMomentsDemoVC'],
    controls: [
        'UITextFieldDemoVC', 'UITextViewDemoVC', 'FSPopoverDemoVC', 'UIAlertDemoVC',
        'ToastDemoVC', 'JobsSideDrawerDemoVC', 'FoldTableDemoVC', 'EmptyTableViewDemoVC', 'EmptyCollectionViewDemoVC',
        'JobsSwiftRefresherDemoVC',
        'RichTextDemoVC',
        'JobsMarqueeDemoVC', 'JobsCardStackDemoVC', 'PicLoadDemoVC', 'JobsSwiftCalendarDemoVC', 'GestureUnlockDemoVC',
        'SlideToUnlockDemoVC', 'JobsSwiftExcelDemoVC', 'TabBarDemoVC', 'UIButtonDemoVC',
    ],
};
export const demoRoutes = Object.fromEntries(Object.entries(byKind).flatMap(([kind, ids]) => ids.map(id => [id, kind])));
export function supportsDemo(id) {
    return Object.prototype.hasOwnProperty.call(demoRoutes, id);
}

/** 停服公告
 * 1.维护前，网站和工作台弹，允许关闭
 * 2.维护中，网站弹，允许关闭；登录页一直显示
 */
fh5.maintenanceConfig = {
  version: '2025-4-7', // 停服日期
  startTime: [2025, 3, 7, 1, 0, 0], //UTC 2024-7-29 06:00:00,
  endTime: [2025, 3, 7, 3, 0, 0], //UTC 2024-7-29 08:00:00,
  isCustomNotice: true,
}

const isWorking = true; // 是否开启停服公告，如果提前结束将这个值改成false
// const isNotLoadMt = window.isNotLoadMt;

function initMaintenance() {
  if (!isWorking || Number(isNotLoadMt)) return;

  try {
    const formatDateInfo = formatMaintainedDate(fh5.maintenanceConfig.startTime, fh5.maintenanceConfig
      .endTime);
    const localMaintenanceConfig = JSON.parse(localStorage.getItem('localMaintenanceConfig') || '{}');
    const isInVersion = localMaintenanceConfig.version === fh5.maintenanceConfig.version;
    const isInLoginPage = window.location.href.includes("login.php");
    const isInDashbord = window.location.href.includes("/dashboard/") || window.location.href.includes(
      "/center/");
    const curTime = new Date().getTime();
    const isBeforeMt = curTime < formatDateInfo.utcStartTime.getTime(); // 停服前
    const isDuringMt = curTime >= formatDateInfo.utcStartTime.getTime() && curTime <= formatDateInfo.utcEndTime.getTime(); // 停服中
    const isDeadline = curTime > formatDateInfo.utcEndTime.getTime(); // 停服后

    if (isBeforeMt && !isInVersion) {
      showMaintenancePanel(formatDateInfo);
    }

    if (isDuringMt) {
      if (isInLoginPage) {
        showMaintenancePanel(formatDateInfo, true);
      }
      if (!isInLoginPage && !isInDashbord && (!isInVersion || (isInVersion && !localMaintenanceConfig.isKnow))) {
        showMaintenancePanel(formatDateInfo);
      }
    }
  } catch (error) {
    console.log('failed to init maintenance', error)
  }
}

function formatMaintainedDate(timeStr1, timeStr2) {
  var timeStr = ''
  const dayArr = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  ]
  const monthArr = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ]

  const utcTimeStamp1 = new Date(Date.UTC(timeStr1[0], timeStr1[1], timeStr1[2], timeStr1[3], timeStr1[4], timeStr1[5]));
  const utcTimeStamp2 = new Date(Date.UTC(timeStr2[0], timeStr2[1], timeStr2[2], timeStr2[3], timeStr2[4], timeStr2[5]));

  const localTimeStamp1 = new Date(utcTimeStamp1);
  const localTimeStamp2 = new Date(utcTimeStamp2);

  function formatDate(utcTimeStamp) {
    const month = monthArr[utcTimeStamp.getMonth()]; // 几月份
    const week = dayArr[utcTimeStamp.getDay()]; // 星期几
    const day = utcTimeStamp.getDate(); // 几号
    const hours = utcTimeStamp.getHours(); // 小时
    const formatHours = hours % 12 || 12;
    const minutes = utcTimeStamp.getMinutes(); // 分钟
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes
    const period = hours < 12 ? 'AM' : 'PM';

    return {
      month: month,
      week: week,
      day: day,
      hours: formatHours,
      minutes: formattedMinutes,
      period: period
    }
  }

  const timeObj1 = formatDate(utcTimeStamp1);
  const timeObj2 = formatDate(utcTimeStamp2);

  const hoursDiff = (utcTimeStamp2 - utcTimeStamp1) / (1000 * 60 * 60); // 小时差
  if (hoursDiff <= 24) {
      timeStr = timeObj1.week + ', ' + timeObj1.month + ' ' + timeObj1.day + ', ' + timeObj1.hours + ':' + timeObj1.minutes + ' ' + timeObj1.period +
    ' to ' + timeObj2.hours + ':' + timeObj2.minutes + ' ' + timeObj2.period
  } else {
      timeStr = timeObj1.week + ', ' + timeObj1.month + ' ' + timeObj1.day + ', ' + timeObj1.hours + ':' + timeObj1.minutes + ' ' + timeObj1.period +
    ' to ' + timeObj2.week + ', ' + timeObj2.month + ' ' + timeObj2.day + ', ' + timeObj2.hours + ':' + timeObj2.minutes + ' ' + timeObj2.period
  }

  return {
      utcStartTime: utcTimeStamp1,
      utcEndTime: utcTimeStamp2,
      timeStr: timeStr,
      hoursDiff: hoursDiff,
  }
}

function showMaintenancePanel(dateInfo, hideClose) {
  hideClose = hideClose || false;
  const maintenancePanel = new MaintenancePanel({
    formatDateInfo: dateInfo,
    hideClose: hideClose
  });

  maintenancePanel.show();
}

function MaintenancePanel(options) {
  var self = this;
  this.options = options || {};
  this.panel = $("<div class='cc-maintenance-panel'></div>");
  this.wrapper = $("<div class='cc-maintenance-wrapper'></div>");
  this.panelLeft = $("<div class='cc-maintenance-panel-left'></div>");
  this.panelRight = $("<div class='cc-maintenance-panel-right'></div>");
  if (this.options.hideClose) {
    this.panelRight.addClass("cc-maintenance-hide");
  }
  this.panelImg = $("<img class='cc-maintenance-img' src='/images/maintenance/maintenance.png'/>");
  this.panelNotice = $("<div class='cc-maintenance-notice'></div>");
  this.panelTitle = $("<div class='cc-maintenance-title'></div>");
  this.panelTitle.text(hf_i18n._gettext("Important Notice: Scheduled Upgrade"));
  this.panelDesc = $("<div class='cc-maintenance-desc'></div>");

  var noticeStr = ''
  var currentTime = new Date().getTime();
  var startTime = this.options.formatDateInfo.utcStartTime.getTime();
  var endTime = this.options.formatDateInfo.utcEndTime.getTime();
  this.isBeforeMt = currentTime < startTime;
  this.isDuringMt = currentTime >= startTime && currentTime <= endTime

  var beforeNotDefault = hf_i18n._gettext("Our systems will undergo scheduled service upgrades from ") + "<span class='cc-maintenance-highlight'>" +this.options.formatDateInfo.timeStr + "</span>. " + hf_i18n._gettext("The upgrade process is expected to last for ") + this.options.formatDateInfo.hoursDiff + hf_i18n._gettext(" hours. ") + hf_i18n._gettext("During this time, readers will <span class='cc-maintenance-bold-text'>still be able to</span> access and browse books as usual, but all other FlipHTML5 features will be temporarily unavailable. We apologize for any inconvenience and thank you for your understanding.");
  var duringNotDefault = hf_i18n._gettext("Our systems are undergoing scheduled work from ") + "<span class='cc-maintenance-highlight'>" +this.options.formatDateInfo.timeStr + "</span>. " + hf_i18n._gettext("The operation will run for approximately ") + this.options.formatDateInfo.hoursDiff + hf_i18n._gettext(" hours. ") + hf_i18n._gettext("FlipHTML5's features will be unavailable. But readers will <span class='cc-maintenance-bold-text'>still be able to</span> browse your books, bookcases, and other content as usual. We apologize for any inconvenience caused and thank you for your understanding.");
  var beforeNotCustom = hf_i18n._gettext("Our systems will undergo scheduled service upgrades from ") + "<span class='cc-maintenance-highlight'>" +this.options.formatDateInfo.timeStr + "</span>. " + hf_i18n._gettext("The upgrade process is expected to last for up to ") + this.options.formatDateInfo.hoursDiff + hf_i18n._gettext(" hours. ") + hf_i18n._gettext("During this time, readers will <span class='cc-maintenance-bold-text'>still be able to</span> access and browse books as usual, but bookcases and all other FlipHTML5 features will be temporarily unavailable. We apologize for any inconvenience and thank you for your understanding.");
  var duringNotCustom = hf_i18n._gettext("Our systems are undergoing scheduled work from ") + "<span class='cc-maintenance-highlight'>" +this.options.formatDateInfo.timeStr + "</span>. " + hf_i18n._gettext("The operation will last for up to ") + this.options.formatDateInfo.hoursDiff + hf_i18n._gettext(" hours. ") + hf_i18n._gettext("During this time, readers will <span class='cc-maintenance-bold-text'>still be able to</span> access and browse books as usual, but bookcases and all other FlipHTML5 features will be temporarily unavailable. We apologize for any inconvenience and thank you for your understanding.");
  if (this.isBeforeMt) {
    noticeStr = fh5.maintenanceConfig.isCustomNotice ? beforeNotCustom : beforeNotDefault;
  } else if (this.isDuringMt) {
    noticeStr = fh5.maintenanceConfig.isCustomNotice ? duringNotCustom : duringNotDefault;
  }

  this.panelDesc.html(noticeStr);
  this.panelConfirm = $("<div class='cc-maintenance-btn confirm'></div>");
  this.panelConfirm.text(hf_i18n._gettext("OK, I got it"));
  this.panelClose = $("<div class='cc-maintenance-btn cancel'></div>");
  this.panelClose.text(hf_i18n._gettext("Close"));

  this.panel.append(this.wrapper
    .append(this.panelLeft
      .append(this.panelImg)
      .append(this.panelNotice
        .append(this.panelTitle)
        .append(this.panelDesc)))
    .append(this.panelRight
      .append(this.panelConfirm)
      .append(this.panelClose)))

  this.panelConfirm.on("click", function () {
    var config = JSON.parse(JSON.stringify(fh5.maintenanceConfig));
    if (self.isDuringMt) {
      config.isKnow = true;
    }

    localStorage.setItem("localMaintenanceConfig", JSON.stringify(config))
    self.hide();
  });

  this.panelClose.on("click", function () {
    self.hide();
  });
};

MaintenancePanel.prototype = {
  constructor: MaintenancePanel,

  show: function () {
    var self = this;
    $("body").append(this.panel)
    setTimeout(function () {
      self.panel.css({
        "bottom": 0,
      });
    }, 800);
  },

  hide: function () {
    var self = this;
    this.panel.css({
      "bottom": -this.panel.height(),
    });
    setTimeout(function () {
      self.panel.remove();
    }, 800);
  },
};

initMaintenance();

/**
 * Get browser type and version
 * */
function getExplore(){
  var Sys = {};
  var ua = navigator.userAgent.toLowerCase();
  var s;

  (s = ua.match(/edg\/([\d\.]+)/)) ? Sys.edge = s[1] :
    (s = ua.match(/rv:([\d.]+)\) like gecko/)) ? Sys.ie = s[1] :
      (s = ua.match(/msie ([\d\.]+)/)) ? Sys.ie = s[1] :
        (s = ua.match(/firefox\/([\d\.]+)/)) ? Sys.firefox = s[1] :
          (s = ua.match(/(?:opera|opr).([\d\.]+)/)) ? Sys.opera = s[1] :
            (s = ua.match(/chrome\/([\d\.]+)/)) ? Sys.chrome = s[1] :
              (s = ua.match(/version\/([\d\.]+).*safari/)) ? Sys.safari = s[1] : 0;
  // 根据关系进行判断
  if (Sys.ie) return ('IE:' + Sys.ie);
  if (Sys.edge) return ('EDGE:' + Sys.edge);
  if (Sys.firefox) return ('Firefox:' + Sys.firefox);
  if (Sys.chrome) return ('Chrome:' + Sys.chrome);
  if (Sys.opera) return ('Opera:' + Sys.opera);
  if (Sys.safari) return ('Safari:' + Sys.safari);
  return 'Unkonwn';
}

/**
 * Track the browser version used by users
 * */
(function (w, l) {
  w[l] = w[l] || [];
  w[l].push({
    'event': 'browserVersion',
    'value': getExplore(),
  });
})(window, 'dataLayer');
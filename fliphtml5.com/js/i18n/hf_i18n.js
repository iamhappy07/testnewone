var hf_i18n = {
    downloadLangs: {},
    _gettext: function (text) {
        try {
            var lang = this.getLang()
            if (lang == 'en') {
                return text;
            }
            var script_href = this.getCallerPath(lang)
            if (this.downloadLangs.hasOwnProperty(script_href)) {
                var lang_obj = this.downloadLangs[script_href]
            } else {
                var lang_obj = this.loadFileSync(script_href)
                lang_obj = typeof lang_obj === 'string' ? JSON.parse(lang_obj) : lang_obj;
                this.downloadLangs[script_href] = lang_obj
            }
            var key = md5(text)
            if (lang_obj.hasOwnProperty(key)) {
                return lang_obj[key]
            } else {
                return text;
            }
        } catch (e) {
            return text;
        }
        // var loadLanguagePack = this.loadFile(script_href)
        // loadLanguagePack
        // .then(languagePack => {
        //   return 'OK'
        // })
        // .catch(error => {
        //   return 'error'
        // })

        // return text;
    },
    // 这个是不要的
    getCallerFilePath: function () {
        var error = new Error();
        var stack = error.stack;
        var callerFilePath = '';
        // 寻找第一个非匿名的函数调用
        stack.split('\n').some(function (line) {
            // 通过正则表达式匹配调用栈信息中的文件路径
            var matches = line.match(/(http[s]?:\/\/[^\s]+\.js)/);

            if (matches) {
                callerFilePath = matches[0];
                return true;
            }
        });
        return callerFilePath;
    },
    // 获取加载的语言文件
    getCallerPath: function (lang) {
        lang = lang ? lang : 'en'
        const error = new Error();
        const stack = error.stack;
        var callerPath = '';
        // 寻找第二个位置的调用栈信息（第一个位置是当前方法）
        const stackLines = stack.split('\n').slice(3);
        if (stackLines.length > 0) {
            // 提取调用方法的路径
            const regex = /(http[s]?:\/\/[^\s]+\.js)/;
            const matches = stackLines[0].match(regex);
            if (matches) {
                callerPath = matches[1];
            }
        }
        if (callerPath != '') {
            var extension = callerPath.substring(callerPath.lastIndexOf('.') + 1);
            extension = extension.toLowerCase()
            if (extension == 'js') {
                callerPath = callerPath.replace(/\?[\S\s]*/, '') // 去掉?后面的
                if (/^https:\/\/(dev-)?exh\.fliphtml5\.com\//.test(callerPath)) {
                    callerPath = callerPath.replace(/^https:\/\/(dev-)?exh\.fliphtml5\.com/, "/exhverse")
                } else {
                    callerPath = callerPath.replace(/^https?:\/\/[^/]+/, "")
                }
                lang = lang.toLowerCase()
                if (lang == 'zh_cn' || lang == 'zh_tw') {
                    lang = lang.replace('_', '-');
                }
                var replace_str = '_' + lang + '.' + extension;
                if (callerPath.match(/min.js$/)) {
                    if (callerPath.match(/build.min.js$/) || callerPath.match(/home.min.js$/) || callerPath.match(/base.min.js$/) || callerPath.match(/upload-book.min.js$/)) {
                        callerPath = callerPath.replace(/.js$/, replace_str);
                    } else {
                        callerPath = callerPath.replace(/.min.js$/, replace_str);
                    }
                } else {
                    callerPath = callerPath.replace(/.js$/, replace_str);
                }
                callerPath = callerPath.toLowerCase()
                callerPath = (location.origin.indexOf('fliphtml5.com') !== -1 ? location.origin : 'https://fliphtml5.com') + '/multi/languages/' + callerPath.replace(/^\/+/, '')
            } else {
                callerPath = ''
            }
        }
        return callerPath;
    },
    // 获取当前语言
    getLang: function () {
        if(typeof window.laji_basic_lang !== 'undefined') return window.laji_basic_lang
        var lang = 'en';
        var link = window.location.href;
        var host = window.location.host
        var pathname = window.location.pathname
        var langs = ['af', 'ak', 'am', 'ar', 'as', 'ay', 'az', 'be', 'bg', 'bho', 'bm', 'bn', 'bs', 'ca', 'ceb', 'ckb', 'co', 'cs', 'cy', 'da', 'de', 'doi', 'dv', 'ee', 'el', 'en', 'eo', 'es', 'et', 'eu', 'fa', 'fi', 'fr', 'fy', 'ga', 'gd', 'gl', 'gn', 'gom', 'gu', 'ha', 'haw', 'he', 'hi', 'hmn', 'hr', 'ht', 'hu', 'hy', 'id', 'ig', 'ilo', 'is', 'it', 'iw', 'ja', 'jv', 'jw', 'ka', 'kk', 'km', 'kn', 'ko', 'kri', 'ku', 'ky', 'la', 'lb', 'lg', 'ln', 'lo', 'lt', 'lus', 'lv', 'mai', 'mg', 'mi', 'mk', 'ml', 'mn', 'mni-Mtei', 'mr', 'ms', 'mt', 'my', 'ne', 'nl', 'no', 'nso', 'ny', 'om', 'or', 'pa', 'pl', 'ps', 'pt', 'qu', 'ro', 'ru', 'rw', 'sa', 'sd', 'si', 'sk', 'sl', 'sm', 'sn', 'so', 'sq', 'sr', 'st', 'su', 'sv', 'sw', 'ta', 'te', 'tg', 'th', 'ti', 'tk', 'tl', 'tr', 'ts', 'tt', 'ug', 'uk', 'ur', 'uz', 'vi', 'xh', 'yi', 'yo', 'zh', 'zu', 'zh_cn', 'zh_tw'];
        var pattern = new RegExp('^(https?:)?\/\/' + host + '\/(edit-book|edit-bookcase|dashboard|editorv)');
        if (link.match(pattern)) { // http://dev-a4.fliphtml5.com/dashboard/publications?lang=ms
            lang = this.getParamValue('lang');
        } else { // http://dev-a4.fliphtml5.com/zh-cn/how-to-make-a-brochure.php
            var arr = pathname.split('/')
            if (arr.length >= 2) {
                lang = arr[1];
            }
        }
        lang = lang.replace(/(^\s*)|(\s*$)/g, "")
        lang = lang.toLowerCase()
        lang = langs.includes(lang) ? lang : 'en';
        return lang;
    },
    loadFile: function (path, callback, onFailed) {
        return new Promise(function (resolve, reject) {
            const filePath = path;//`i18n/${language}.json`;
            const xhr = new XMLHttpRequest();
            xhr.open('GET', filePath);
            xhr.onload = function () {
                if (xhr.status === 200) {
                    const languagePack = JSON.parse(xhr.responseText);
                    resolve(languagePack);
                } else {
                    reject('Failed to load language pack');
                }
            };
            xhr.send();
        });
        // var head = document.getElementsByTagName('head')[0];
        // var script = document.createElement('script');
        // script.src = path;
        // script.type = 'text/javascript';
        // script.async = false
        // script.onload = script.onreadystatechange = function () {
        //     callback && callback()
        // };
        // if (onFailed && typeof (onFailed) == "function") {
        //     script.onerror = onFailed;
        // }
        // head.appendChild(script);
    },
    loadFileUlr: function (script_href) {
        var lang_obj = this.loadFileSync(script_href)
        lang_obj = typeof lang_obj === 'string' ? JSON.parse(lang_obj) : lang_obj;
        this.downloadLangs[script_href] = lang_obj
        return lang_obj;
    },
    loadFileSync: function (url) {
        const xhr = new XMLHttpRequest();
        url = url + '?' + this.getCurretnDate()
        try {
            xhr.open('GET', url, false); // 设置 async 参数为 false 表示同步请求
            xhr.send();
            if (xhr.status === 200) {
                return xhr.responseText;
            } else {
                return "{}"
            }
        } catch (e) {
            return "{}"
        }
    },
    getCurretnDate: function () {
        var currentDate = new Date();
        var year = currentDate.getFullYear();
        var month = currentDate.getMonth() + 1; // 月份是从 0 开始计数，所以需要加 1
        var day = currentDate.getDate();
        return '' + year + month + day
    }
};
$(function () {
    var lang = hf_i18n.getLang()
    if (lang == 'en') {
        return;
    }
    lang = lang.toLowerCase()
    if (lang == 'zh_cn' || lang == 'zh_tw') {
        lang = lang.replace('_', '-');
    }
    var link = (location.origin.indexOf('fliphtml5.com') !== -1 ? location.origin : 'https://fliphtml5.com') + '/multi/languages/js/build/build.min_' + lang + '.js?' + hf_i18n.getCurretnDate()
    hf_i18n.loadFileUlr(link);
})
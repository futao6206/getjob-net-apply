// ==UserScript==
// @name         网申自动填写
// @namespace    https://github.com/futao6206/getjob-net-apply
// @version      1.1.1
// @description  在北森、大易、Moka、国聘等网申页，用本机简历填写报名表。免费，不代提交。
// @match        http://*/*
// @match        https://*/*
// @noframes
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @grant        GM_getResourceText
// @grant        GM_addElement
// @resource     pdfWorker https://cdn.jsdelivr.net/gh/futao6206/getjob-net-apply@5cf616cc65a9c25e073b3a4ef50507930a8a53e2/vendor/pdfjs/pdf.worker.min.mjs#sha256-G6oYRMicgKWyeXyRbnWrKSVL5G2OnLU8tjZNeq2EvjY=
// @resource     pdfLib https://cdn.jsdelivr.net/gh/futao6206/getjob-net-apply@5cf616cc65a9c25e073b3a4ef50507930a8a53e2/vendor/pdfjs/pdf.min.mjs#sha256-J/wqBXoA+SpDNK0G4X29clmRKVTp+392QAvMpf0ZCpw=
// @inject-into  page
// @license      MIT
// ==/UserScript==

// pdf.js 4.10.38，Apache-2.0。Greasy Fork 不收压缩代码，所以不嵌进这个文件。
'use strict';

function gjPdfClassic(source) {
  return String(source || '')
    .replace(/import\.meta\.url/g, '""')
    .replace(/import\.meta/g, '({})')
    .replace(/;export\{[^}]*\};?\s*$/, ';');
}

function gjInjectPdf(name) {
  let source = '';
  try {
    if (typeof GM_getResourceText === 'function') source = GM_getResourceText(name);
  } catch (_) { /* 管理器没有把资源放出来 */ }
  const code = gjPdfClassic(source);
  if (!code) return;
  const text = '(function(){\n' + code + '\n})();';
  if (typeof GM_addElement === 'function') {
    GM_addElement('script', { textContent: text });
    return;
  }
  const el = document.createElement('script');
  el.textContent = text;
  (document.head || document.documentElement).appendChild(el);
}

globalThis.__gjLoadPdfWorker = function () {
  gjInjectPdf('pdfWorker');
};
globalThis.__gjLoadPdfLib = function () {
  gjInjectPdf('pdfLib');
};

"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // src/core.js
  var require_core = __commonJS({
    "src/core.js"(exports, module) {
      "use strict";
      var PDF_MAX_BYTES = 5 * 1024 * 1024;
      var PDF_MAX_PAGES = 5;
      var MIN_TEXT_CHARS = 20;
      var SECTIONS = [
        {
          title: "基本信息",
          fields: [
            { key: "name", label: "姓名" },
            { key: "idNo", label: "证件号", placeholder: "身份证或护照号" },
            { key: "gender", label: "性别", options: ["男", "女"] },
            { key: "birthday", label: "出生日期", picker: "date" },
            { key: "phone", label: "手机", local: true },
            { key: "email", label: "邮箱", local: true },
            { key: "years", label: "工作年限", placeholder: "例如 9年" },
            { key: "jobStatus", label: "求职状态", options: ["在职", "离职", "在校"] }
          ]
        },
        {
          title: "教育经历",
          note: "写最高学历那一段。简历只有年份时，入学按 9 月、毕业按 6 月，可以改",
          fields: [
            { key: "school", label: "学校" },
            { key: "degree", label: "学历", options: ["大专", "本科", "硕士", "博士"] },
            { key: "major", label: "专业" },
            { key: "eduRange", label: "在校时间", picker: "monthRange" }
          ]
        },
        {
          title: "工作经历",
          note: "写最近一段。城市按公司名开头认，不对可以改",
          fields: [
            { key: "company", label: "公司" },
            { key: "title", label: "职位" },
            { key: "city", label: "工作城市", placeholder: "例如 广州" },
            { key: "workRange", label: "在职时间", picker: "monthRange" },
            { key: "role", label: "现从事职业", placeholder: "和下拉不完全一样时，会选接近的" },
            { key: "industry", label: "现从事行业", placeholder: "会先搜索，再勾选接近的一项" },
            { key: "salary", label: "现月薪", placeholder: "例如 20000。下拉是区间时选包含这个数的一档" },
            { key: "duties", label: "工作职责", placeholder: "最近一段在做什么", multiline: true, max: 500 }
          ]
        },
        {
          title: "求职意向",
          note: "能对上的直接填。只能推测的会先选一个接近的，标成待核对。月薪简历里没有就不会填",
          fields: [
            { key: "intent", label: "搜索关键词", placeholder: "例如 iOS 开发" },
            { key: "expectRole", label: "期望职业", placeholder: "例如 iOS 高级开发工程师。会选接近的，放到待核对" },
            { key: "expectIndustry", label: "期望行业", placeholder: "会先搜索，再勾选接近的一项" },
            { key: "expectCity", label: "期望城市", placeholder: "例如 广州" },
            { key: "expectSalary", label: "期望月薪", placeholder: "例如 25000。下拉是区间时选包含这个数的一档" },
            { key: "arrival", label: "到岗时间", placeholder: "例如 随时到岗。没有这一项时选最短的一档" }
          ]
        },
        {
          title: "语言",
          note: "听说和读写用同一档",
          fields: [
            { key: "language", label: "语言", placeholder: "例如 英语" },
            { key: "langLevel", label: "掌握程度", options: ["一般", "良好", "熟练", "精通"] }
          ]
        },
        {
          title: "其他",
          note: "很多表会问，写了才会填",
          fields: [
            { key: "politics", label: "政治面貌", options: ["中共党员", "中共预备党员", "共青团员", "群众", "民主党派"] },
            { key: "gpa", label: "绩点", placeholder: "例如 3.6 / 4.0" }
          ]
        }
      ];
      var ALL_FIELDS = SECTIONS.flatMap((section) => section.fields);
      var FIELD_KEYS = ALL_FIELDS.map((field) => field.key);
      var LOCAL_KEYS = ALL_FIELDS.filter((field) => field.local).map((field) => field.key);
      var HINT_KEYS = ["school", "degree", "company", "title", "intent", "city", "language"];
      var ID_LABELS = ["证件号", "证件号码", "身份证", "身份证号", "身份证号码", "idnumber", "idno"];
      var RULES = [
        { key: "name", aliases: ["姓名", "真实姓名", "您的姓名", "fullname", "name"], exclude: /紧急|推荐|家长|父亲|母亲|父母|监护|英文名|firstname|lastname|^姓$|^名$/i },
        { key: "idNo", aliases: ID_LABELS.slice(), exclude: /紧急联系人|推荐人|家长|父亲|母亲|父母|监护人/ },
        { key: "gender", aliases: ["性别", "gender", "sex"], exclude: /紧急|推荐|家长|父亲|母亲/ },
        { key: "phone", aliases: ["手机", "手机号", "手机号码", "移动电话", "联系电话", "电话", "phone", "mobile", "tel"], exclude: /紧急|推荐|家长|父亲|母亲|父母|监护|固话|座机|区号|分机|联系人/ },
        { key: "email", aliases: ["邮箱", "电子邮箱", "电子邮件", "email", "e-mail"], exclude: /紧急|推荐|家长|父亲|母亲|父母|监护|联系人/ },
        { key: "school", aliases: ["学校", "学校名称", "毕业院校", "毕业学校", "就读学校", "就读院校", "最高学历院校", "school", "university", "college"], exclude: /第一学历/ },
        { key: "degree", aliases: ["学历", "最高学历", "教育程度", "学位", "degree"], exclude: /第一学历|期望/ },
        { key: "major", aliases: ["专业", "专业名称", "所学专业", "major"], exclude: /期望/ },
        { key: "eduRange", aliases: ["在校时间", "在读时间", "就读时间", "教育起止时间"], exclude: /工作|在职/ },
        { key: "company", aliases: ["公司", "公司名称", "工作单位", "单位名称", "现工作单位", "company", "employer"], exclude: /期望|推荐/ },
        { key: "title", aliases: ["职位", "职位名称", "岗位", "职务", "jobtitle", "position"], exclude: /期望|应聘|担任|推荐|现从事|目前职业/ },
        { key: "workRange", aliases: ["在职时间", "任职时间", "工作起止时间"], exclude: /在校|就读|教育/ },
        { key: "birthday", aliases: ["出生日期", "生日", "出生年月"], exclude: /家长|父亲|母亲|父母/ },
        { key: "years", aliases: ["工作年限", "工作经验", "从业年限"], exclude: /开始|结束|在校|期望/ },
        { key: "jobStatus", aliases: ["求职状态", "在职状态", "目前状态", "工作状态", "就职状态"], exclude: /到岗/ },
        { key: "city", aliases: ["现工作城市", "工作城市", "所在城市", "现居城市"], exclude: /期望|户口|籍贯|家乡/ },
        { key: "role", aliases: ["现从事职业", "目前职业", "当前职业", "现职业"], exclude: /期望/ },
        { key: "industry", aliases: ["现从事行业", "目前行业", "所在行业", "从事行业"], exclude: /期望/ },
        { key: "salary", aliases: ["现月薪税前", "现月薪", "目前月薪", "当前月薪", "目前薪资"], exclude: /期望/ },
        { key: "duties", aliases: ["工作职责", "职责描述", "岗位职责", "工作内容", "工作描述"], exclude: /期望/ },
        { key: "intent", aliases: ["搜索职位关键词", "职位关键词", "求职意向", "求职关键词"], exclude: /期望/ },
        { key: "expectRole", aliases: ["期望从事职业", "期望职位", "期望职业", "期望岗位"], exclude: /$^/ },
        { key: "expectIndustry", aliases: ["期望从事行业", "期望行业"], exclude: /$^/ },
        { key: "expectCity", aliases: ["期望工作城市", "期望城市", "意向城市"], exclude: /$^/ },
        { key: "expectSalary", aliases: ["期望月薪税前", "期望月薪", "期望薪资", "期望工资"], exclude: /$^/ },
        { key: "arrival", aliases: ["到岗时间", "最快到岗", "可到岗时间"], exclude: /$^/ },
        { key: "language", aliases: ["语言类型", "语种", "外语语种"], exclude: /等级|掌握|听说|读写/ },
        { key: "langLevel", aliases: ["掌握程度", "听说能力", "读写能力", "听说", "读写"], exclude: /类型|语种/ },
        { key: "politics", aliases: ["政治面貌", "政治面目"], exclude: /$^/ },
        { key: "gpa", aliases: ["绩点", "gpa", "成绩绩点"], exclude: /$^/ }
      ];
      var DEGREE_ALIASES = {
        大专: ["专科", "高职", "高职专科"],
        本科: ["大学本科", "学士", "本科生", "全日制本科"],
        硕士: ["硕士研究生", "研究生", "硕士生"],
        博士: ["博士研究生", "博士生"]
      };
      var DEGREE_RANK = {
        大专: ["无学位"],
        本科: ["学士", "学士学位"],
        硕士: ["硕士", "硕士学位"],
        博士: ["博士", "博士学位"]
      };
      var GENDER_ALIASES = {
        男: ["male", "m"],
        女: ["female", "f"]
      };
      var RECRUIT_HOST_SUFFIXES = [
        "zhiye.com",
        "hotjob.cn",
        "job.chinatelecom.com.cn",
        "iguopin.com",
        "mokahr.com",
        "moka.com"
      ];
      function labelOf(key) {
        const found = ALL_FIELDS.find((field) => field.key === key);
        return found ? found.label : key;
      }
      function emptyProfile() {
        const profile = {};
        FIELD_KEYS.forEach((key) => {
          profile[key] = "";
        });
        return profile;
      }
      function normLabel(value) {
        return String(value || "").replace(/\s+/g, "").replace(/[*:：:（）()【】[\]·]/g, "").trim().toLowerCase();
      }
      function normText(value) {
        return String(value || "").replace(/\s+/g, "").trim().toLowerCase();
      }
      function hasValue(value) {
        return String(value || "").trim() !== "";
      }
      function filledKeys(profile) {
        return FIELD_KEYS.filter((key) => hasValue(profile && profile[key]));
      }
      function pad2(n) {
        return String(n).padStart(2, "0");
      }
      function formatDate(point) {
        if (!point || !point.year) return "";
        return `${point.year}-${pad2(point.month || 1)}-${pad2(point.day || 1)}`;
      }
      function formatMonth(point) {
        if (!point || !point.year || !point.month) return "";
        return `${point.year}-${pad2(point.month)}`;
      }
      function completeBirthday(value) {
        const point = parsePoint(value);
        if (!point || !point.year || point.ongoing) return String(value || "").trim();
        return formatDate({ year: point.year, month: point.month || 1, day: point.day || 1 });
      }
      function defaultEduRange(value) {
        const raw = String(value || "").trim();
        if (!raw) return "";
        const start = rangePoint(raw, 0);
        const end = rangePoint(raw, 1);
        const startMissing = !!(start && start.year && !start.month);
        const endMissing = !!(end && end.year && !end.ongoing && !end.month);
        if (!startMissing && !endMissing) return raw;
        const left = start && start.year ? `${start.year}-${pad2(startMissing ? 9 : start.month)}` : "";
        let right = "";
        if (end && end.ongoing) right = "至今";
        else if (end && end.year) right = `${end.year}-${pad2(endMissing ? 6 : end.month)}`;
        if (left && right) return `${left} – ${right}`;
        return left || right || raw;
      }
      function joinMonthRange(start, end) {
        const left = String(start || "").trim();
        const right = String(end || "").trim();
        if (!left && !right) return "";
        if (left && !right) return `${left} – 至今`;
        if (!left) return right;
        return `${left} – ${right}`;
      }
      function sanitizeProfile(input) {
        const profile = emptyProfile();
        const source = input && typeof input === "object" ? input : {};
        FIELD_KEYS.forEach((key) => {
          const field = ALL_FIELDS.find((item) => item.key === key);
          let value = String(source[key] == null ? "" : source[key]).replace(/\s+/g, " ").trim();
          const limit = field && field.max ? field.max : 120;
          if (value.length > limit) value = value.slice(0, limit);
          if (field && field.options && value && field.options.indexOf(value) < 0) value = "";
          if (key === "birthday") value = completeBirthday(value);
          if (key === "eduRange") value = defaultEduRange(value);
          profile[key] = value;
        });
        return profile;
      }
      function limitMessage(kind, overPages, overSize) {
        const verb = kind === "upload" ? "不能上传识别" : "没有读取";
        if (overPages && overSize) return `这份 PDF 超过 5 页，也超过 5 MB，${verb}。换一份，或改成手动填写。`;
        if (overPages) return `这份 PDF 超过 5 页，${verb}。换一份，或改成手动填写。`;
        if (overSize) return `这份 PDF 超过 5 MB，${verb}。换一份，或改成手动填写。`;
        return "";
      }
      function activeRules() {
        return RULES.map((rule) => ({
          key: rule.key,
          aliases: rule.aliases.slice(),
          exclude: rule.exclude,
          excludeWords: []
        }));
      }
      function ruleHits(label) {
        const normalized = normLabel(label);
        if (!normalized) return [];
        const raw = String(label || "");
        return activeRules().filter((rule) => {
          if (rule.aliases.indexOf(normalized) < 0) return false;
          if (rule.exclude && (rule.exclude.test(raw) || rule.exclude.test(normalized))) return false;
          return !rule.excludeWords.some((word) => raw.indexOf(word) >= 0 || normalized.indexOf(word) >= 0);
        }).map((rule) => rule.key);
      }
      function dateFieldKey(label, section) {
        const normalized = normLabel(label);
        if (normalized === "出生日期" || normalized === "生日" || normalized === "出生年月") return "birthday";
        const start = normalized === "开始时间" || normalized === "入学时间" || normalized === "入校时间" || normalized === "入职时间";
        const end = normalized === "结束时间" || normalized === "毕业时间" || normalized === "离职时间";
        if (!start && !end) return "";
        const sec = String(section || "");
        if (/教育|在校|学校/.test(sec)) return start ? "eduStart" : "eduEnd";
        if (/工作|实习|在职/.test(sec)) return start ? "workStart" : "workEnd";
        return "";
      }
      function matchRule(label, section) {
        const dated = dateFieldKey(label, section);
        if (dated && dated !== "birthday") return dated;
        const hits = ruleHits(label);
        if (hits.length === 1) return hits[0];
        return dated || null;
      }
      function unmatchedLabels(fields) {
        const seen = {};
        const out = [];
        (Array.isArray(fields) ? fields : []).forEach((field) => {
          if (!field || field.silent || field.skip || !field.empty || field.control === "date") return;
          if (ignoredField(field.label)) return;
          const normalized = normLabel(field.label);
          if (!normalized || seen[normalized]) return;
          if (matchRule(field.label, field.section)) return;
          seen[normalized] = true;
          out.push(normalized);
        });
        return out;
      }
      function ignoredField(label) {
        return /推荐码|内推码/.test(normLabel(label));
      }
      function userFillsId(label) {
        return ID_LABELS.indexOf(normLabel(label)) >= 0;
      }
      function isOtherPerson(label) {
        return /紧急联系人|推荐人|推荐单位|家长|父亲|母亲|父母|监护人/.test(String(label || ""));
      }
      function isRecruitHost(url) {
        let host = "";
        try {
          host = new URL(String(url || "")).hostname.toLowerCase();
        } catch (_) {
          return false;
        }
        return RECRUIT_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
      }
      function classifyPage(url, fields, challenge) {
        if (challenge) return { ok: false, challenge: true };
        const list = Array.isArray(fields) ? fields : [];
        const visible = list.filter((field) => field && !field.silent);
        const strong = /学校|学历|专业|毕业|教育|工作经历|简历|政治面貌|school|university|college|degree|major|education/i;
        const weak = /姓名|手机|邮箱|电话|fullname|name|phone|mobile|e-?mail/i;
        const strongHits = visible.filter((field) => strong.test(field.label || ""));
        const weakHits = visible.filter((field) => weak.test(field.label || ""));
        const hasPassword = list.some((field) => field && field.skip === "password");
        if (hasPassword && strongHits.length === 0) return { ok: false, challenge: false };
        if (strongHits.length >= 1 && (weakHits.length >= 1 || visible.length >= 4)) {
          return { ok: true, challenge: false };
        }
        if (!hasPassword && weakHits.length >= 2 && visible.length >= 4) {
          return { ok: true, challenge: false };
        }
        if (isRecruitHost(url) && (strongHits.length >= 1 || weakHits.length >= 2) && visible.length >= 3) {
          return { ok: true, challenge: false };
        }
        return { ok: false, challenge: false };
      }
      function optionMatch(key, profileValue, options) {
        const list = (Array.isArray(options) ? options : []).map((item) => String(item || "").trim()).filter(Boolean);
        const value = String(profileValue || "").trim();
        if (!value || !list.length) return null;
        const exact = list.find((item) => normText(item) === normText(value));
        if (exact) return { optionText: exact, status: "filled" };
        let aliases = [];
        if (key === "degree") aliases = (DEGREE_ALIASES[value] || []).slice();
        if (key === "gender") aliases = (GENDER_ALIASES[value] || []).slice();
        if (key === "politics") aliases = [value];
        const hits = list.filter((item) => {
          const left = normText(item);
          return aliases.some((alias) => {
            const right = normText(alias);
            if (!right || right === normText(value)) {
              return key === "politics" && (left.includes(right) || right.includes(left));
            }
            return left === right || left.includes(right) || right.includes(left);
          });
        });
        const unique = [];
        hits.forEach((item) => {
          if (unique.indexOf(item) < 0) unique.push(item);
        });
        if (unique.length === 1) {
          return {
            optionText: unique[0],
            status: "check",
            reason: `资料写「${value}」，选了「${unique[0]}」`
          };
        }
        return null;
      }
      function acceptTexts(key, value) {
        const out = [];
        function add(text) {
          const item = String(text || "").trim();
          if (item && out.indexOf(item) < 0) out.push(item);
        }
        add(value);
        let aliases = [];
        if (key === "degree") aliases = DEGREE_ALIASES[value] || [];
        if (key === "gender") aliases = GENDER_ALIASES[value] || [];
        aliases.forEach(add);
        return out;
      }
      var CITY_PARENT = {
        北京: ["北京", "北京市"],
        上海: ["上海", "上海市"],
        天津: ["天津", "天津市"],
        重庆: ["重庆", "重庆市"],
        广州: ["广东", "广东省"],
        深圳: ["广东", "广东省"],
        佛山: ["广东", "广东省"],
        东莞: ["广东", "广东省"],
        杭州: ["浙江", "浙江省"],
        宁波: ["浙江", "浙江省"],
        南京: ["江苏", "江苏省"],
        苏州: ["江苏", "江苏省"],
        无锡: ["江苏", "江苏省"],
        成都: ["四川", "四川省"],
        武汉: ["湖北", "湖北省"],
        长沙: ["湖南", "湖南省"],
        西安: ["陕西", "陕西省"],
        郑州: ["河南", "河南省"],
        青岛: ["山东", "山东省"],
        济南: ["山东", "山东省"],
        厦门: ["福建", "福建省"],
        福州: ["福建", "福建省"],
        合肥: ["安徽", "安徽省"],
        昆明: ["云南", "云南省"],
        大连: ["辽宁", "辽宁省"]
      };
      var ARRIVAL_SOON = ["随时到岗", "随时", "即时到岗", "可立即到岗", "立即到岗", "即可到岗", "一周内", "一周以内", "一周内到岗", "一个月内"];
      function cityParents(value) {
        const name = String(value || "").replace(/市$/, "").trim();
        return (CITY_PARENT[name] || []).slice();
      }
      function cityFromCompany(name) {
        const text = String(name || "");
        const cities = Object.keys(CITY_PARENT).sort((a, b) => b.length - a.length);
        return cities.find((city) => text.startsWith(city)) || "";
      }
      function parsePoint(text) {
        const raw = String(text || "").replace(/\s+/g, "");
        if (!raw) return null;
        if (/至今|现在/.test(raw)) return { ongoing: true };
        const full = raw.match(/(\d{4})[.\-/年](\d{1,2})[.\-/月](\d{1,2})/);
        if (full) return { year: Number(full[1]), month: Number(full[2]), day: Number(full[3]) };
        const ym = raw.match(/(\d{4})[.\-/年](\d{1,2})/);
        if (ym) return { year: Number(ym[1]), month: Number(ym[2]), day: 0 };
        const year = raw.match(/(\d{4})/);
        if (year) return { year: Number(year[1]), month: 0, day: 0 };
        return null;
      }
      function rangeParts(range) {
        const raw = String(range || "").trim();
        if (!raw) return ["", ""];
        const spaced = raw.split(/\s+[–—~～至到-]\s+/);
        if (spaced.length >= 2) return [spaced[0], spaced.slice(1).join(" ")];
        const glued = raw.match(/^(.+?)\s*[-–—~～至到]\s*(至今|现在|\d{4}.*)$/);
        if (glued) return [glued[1], glued[2]];
        return [raw, ""];
      }
      function rangePoint(range, index) {
        const parts = rangeParts(range);
        return parsePoint(parts[index] || "");
      }
      function dateCopy(point) {
        if (!point || point.ongoing || !point.year) return "";
        if (!point.month) return String(point.year);
        if (!point.day) return `${point.year}/${point.month}`;
        return `${point.year}/${point.month}/${point.day}`;
      }
      function scoreYearOption(value, options) {
        const list = (Array.isArray(options) ? options : []).map((item) => String(item || "").trim()).filter(Boolean);
        const wanted = String(value || "").replace(/\s+/g, "");
        if (!wanted || !list.length) return null;
        const exacts = list.filter((item) => {
          const text = item.replace(/\s+/g, "");
          const left = text.replace(/年$/, "");
          const right = wanted.replace(/年$/, "");
          return text === wanted || left === right && /^\d{1,2}$/.test(right);
        });
        const exact = exacts.find((item) => /年/.test(item)) || exacts[0];
        if (exact) return { optionText: exact, status: "filled", reason: "" };
        const num = wanted.match(/^(\d{1,2})年?$/);
        const years = num ? Number(num[1]) : 0;
        if (!years) return null;
        let best = "";
        let bestWidth = 99;
        list.forEach((item) => {
          const text = item.replace(/\s+/g, "");
          const span = text.match(/(\d+)[-~～—至到](\d+)年?$/);
          const above = text.match(/(\d+)年(?:以上|及以上)/);
          const below = text.match(/(\d+)年(?:以下|以内)/);
          let lo = 0;
          let hi = 0;
          let width = 99;
          let inside = false;
          if (span) {
            lo = Number(span[1]);
            hi = Number(span[2]);
            width = hi - lo;
            inside = years >= lo && years <= hi;
          } else if (above) {
            lo = Number(above[1]);
            width = 40;
            inside = years >= lo;
          } else if (below) {
            hi = Number(below[1]);
            width = hi;
            inside = years <= hi;
          }
          if (!inside || width >= bestWidth) return;
          best = item;
          bestWidth = width;
        });
        if (!best) return null;
        return { optionText: best, status: "check", reason: `资料写「${value}」，选了「${best}」` };
      }
      function moneyYuan(num, unit, fallbackUnit) {
        const n = Number(num);
        if (!Number.isFinite(n)) return null;
        const u = String(unit || fallbackUnit || "");
        if (u === "万") return Math.round(n * 1e4);
        if (u === "千" || u.toLowerCase() === "k") return Math.round(n * 1e3);
        if (u === "元") return Math.round(n);
        if (n >= 100) return Math.round(n);
        return Math.round(n * 1e3);
      }
      function salaryYuan(value) {
        const raw = String(value || "").replace(/[,，\s]/g, "");
        if (!raw || /面议/.test(raw)) return null;
        const wan = raw.match(/(\d+(?:\.\d+)?)万/);
        if (wan) return Math.round(Number(wan[1]) * 1e4);
        const k = raw.match(/(\d+(?:\.\d+)?)[kK千]/);
        if (k) return Math.round(Number(k[1]) * 1e3);
        const num = raw.match(/(\d{3,8})/);
        return num ? Number(num[1]) : null;
      }
      function salaryBand(text) {
        const raw = String(text || "").replace(/\s+/g, "");
        if (!raw || /面议/.test(raw)) return null;
        const range = raw.match(/(\d+(?:\.\d+)?)(万|千|[kK]|元)?\s*[-~～—–至到]\s*(\d+(?:\.\d+)?)(万|千|[kK]|元)?/);
        if (range) {
          const lo = moneyYuan(range[1], range[2], range[4]);
          const hi = moneyYuan(range[3], range[4], range[2]);
          if (lo == null || hi == null) return null;
          return lo <= hi ? { lo, hi } : { lo: hi, hi: lo };
        }
        const below = raw.match(/(\d+(?:\.\d+)?)(万|千|[kK]|元)?(?:以下|以内)/);
        if (below) {
          const hi = moneyYuan(below[1], below[2], "");
          return hi == null ? null : { lo: 0, hi };
        }
        const above = raw.match(/(\d+(?:\.\d+)?)(万|千|[kK]|元)?(?:以上|及以上)/);
        if (above) {
          const lo = moneyYuan(above[1], above[2], "");
          return lo == null ? null : { lo, hi: Infinity };
        }
        return null;
      }
      function scoreSalaryOption(value, options) {
        const yuan = salaryYuan(value);
        const list = (Array.isArray(options) ? options : []).map((item) => String(item || "").trim()).filter(Boolean);
        if (!yuan || !list.length) return null;
        let best = "";
        let bestWidth = Infinity;
        list.forEach((item) => {
          const band = salaryBand(item);
          if (!band || yuan < band.lo || yuan > band.hi) return;
          const width = band.hi === Infinity ? 1e15 : band.hi - band.lo;
          if (width >= bestWidth) return;
          best = item;
          bestWidth = width;
        });
        if (!best) return null;
        return { optionText: best, status: "check", reason: `资料写「${value}」，选了「${best}」` };
      }
      function arrivalDays(text) {
        const raw = String(text || "").replace(/\s+/g, "");
        if (!raw || /面议|待定|协商|不确定/.test(raw)) return null;
        if (/随时|立即|即时|即可|马上/.test(raw)) return 0;
        if (/三个月以上|三个月后|3个月以上|三月以上/.test(raw)) return 120;
        if (/三个月|3个月|三月/.test(raw)) return 90;
        if (/两个月|2个月|两月/.test(raw)) return 60;
        if (/半个月|半月|两周|14天/.test(raw)) return 14;
        if (/一个月|1个月|30天|一月/.test(raw)) return 30;
        if (/一周|7天|七天/.test(raw)) return 7;
        return null;
      }
      function scoreArrivalOption(value, options) {
        const need = arrivalDays(value);
        const list = (Array.isArray(options) ? options : []).map((item) => String(item || "").trim()).filter(Boolean);
        if (need == null || !list.length) return null;
        let best = "";
        let bestDays = Infinity;
        list.forEach((item) => {
          const days = arrivalDays(item);
          if (days == null || days < need || days >= bestDays) return;
          best = item;
          bestDays = days;
        });
        if (!best) return null;
        const same = normText(best) === normText(value);
        return {
          optionText: best,
          status: same ? "filled" : "check",
          reason: same ? "" : `资料写「${value}」，选了「${best}」`
        };
      }
      function scoreApproxOption(value, options, searches) {
        const rawKeys = Array.isArray(searches) && searches.length ? searches : [value];
        const keys = rawKeys.map((item) => String(item || "").trim()).filter((item) => item.length >= 2);
        const primary = String(value || "").replace(/\s+/g, "");
        const distinctive = keys.filter((item) => /^(ios|android|前端|后端|算法|测试|运维)$/i.test(item));
        const list = (Array.isArray(options) ? options : []).map((item) => String(item || "").trim()).filter(Boolean);
        const anyDistinctive = distinctive.length > 0 && list.some((item) => {
          const lower = item.toLowerCase();
          return distinctive.some((token) => lower.includes(token.toLowerCase()));
        });
        let best = "";
        let bestScore = 0;
        list.forEach((item) => {
          const text = item.replace(/\s+/g, "");
          if (!text || text.length > 40) return;
          if (/^请选择|^搜索|^不限|^确定|^取消|^已选|^清空|^搜索结果|^请在左侧|^全国$/.test(text)) return;
          const lower = text.toLowerCase();
          if (anyDistinctive && !distinctive.some((token) => lower.includes(token.toLowerCase()))) return;
          let score = 0;
          if (primary && text.includes(primary)) score += 100;
          keys.forEach((key) => {
            if (lower.includes(key.toLowerCase())) score += 30 + key.length;
          });
          if (!score) return;
          score -= text.length;
          if (score <= bestScore) return;
          best = item;
          bestScore = score;
        });
        if (!best) return null;
        const same = normText(best) === normText(value);
        return {
          optionText: best,
          status: same ? "filled" : "check",
          reason: same ? "" : `资料写「${value}」，选了「${best}」`
        };
      }
      function tagDateSections(list) {
        let mode = "";
        list.forEach((field) => {
          if (!field) return;
          const label = String(field.label || "");
          const section = String(field.section || "");
          if (/教育/.test(section)) mode = "edu";
          else if (/工作|实习/.test(section)) mode = "work";
          if (/学校名称|毕业院校/.test(label)) mode = "edu";
          if (/公司名称|工作单位/.test(label)) mode = "work";
          if (field.control === "date" && !field.section) {
            if (mode === "edu") field.section = "教育经历";
            if (mode === "work") field.section = "工作经历";
          }
        });
      }
      function planDateWrite(field, safe) {
        const kind = dateFieldKey(field.label, field.section);
        const fix = kind === "birthday" ? "birthday" : kind.indexOf("edu") === 0 ? "eduRange" : "workRange";
        if (!kind) {
          return {
            id: field.id,
            status: "miss",
            reason: "看不出这段日期该填哪一段",
            label: field.label,
            copy: "",
            fix: ""
          };
        }
        let point = null;
        if (kind === "birthday") point = parsePoint(safe.birthday);
        else if (kind === "eduStart" || kind === "workStart") point = rangePoint(kind.indexOf("edu") === 0 ? safe.eduRange : safe.workRange, 0);
        else point = rangePoint(kind.indexOf("edu") === 0 ? safe.eduRange : safe.workRange, 1);
        const copy = dateCopy(point);
        if (!point) {
          return { id: field.id, status: "miss", reason: "资料里空着", fix, label: field.label, copy: "", key: fix };
        }
        if (point.ongoing) {
          return { id: field.id, status: "miss", reason: "资料写的是至今", fix, label: field.label, copy: "至今", key: fix };
        }
        if (!point.month) {
          return { id: field.id, status: "miss", reason: "资料里只有年份，没有月份", fix, label: field.label, copy, key: fix };
        }
        return {
          id: field.id,
          key: fix,
          control: "date",
          year: point.year,
          month: point.month,
          day: point.day || 1,
          status: "filled",
          reason: "",
          copy,
          value: copy,
          label: field.label
        };
      }
      function decorateSelect(field, key, value, matched) {
        const accept = acceptTexts(key, value);
        const write = {
          id: field.id,
          key,
          control: field.control,
          optionText: matched ? matched.optionText : accept[0] || value,
          accept: matched ? accept.concat([matched.optionText]) : accept,
          lazy: !!field.lazy,
          status: matched ? matched.status : "filled",
          reason: matched ? matched.reason || "" : "",
          copy: value,
          label: field.label
        };
        if (key === "years") {
          write.kind = "years";
          const num = String(value || "").match(/(\d{1,2})/);
          if (num) write.search = num[1];
          write.searches = num ? [num[1], `${num[1]}年`] : [];
        } else if (key === "city" || key === "expectCity") {
          write.kind = "city";
          write.parents = cityParents(value);
          write.search = String(value || "").replace(/市$/, "");
          write.searches = [];
          if (write.search) write.searches.push(write.search);
          write.parents.forEach((item) => {
            if (item && write.searches.indexOf(item) < 0) write.searches.push(item);
          });
          write.status = "check";
          write.reason = `按「${value}」选城市，请核对`;
        } else if (key === "role" || key === "expectRole") {
          write.kind = "approx";
          write.searches = roleSearches(value);
          write.search = write.searches[0] || value;
          write.status = "check";
          if (!write.reason) write.reason = `按「${value}」选接近的一项，请核对`;
        } else if (key === "industry" || key === "expectIndustry") {
          write.kind = "approx";
          write.searches = industrySearches(value);
          write.search = write.searches[0] || value;
          write.status = "check";
          if (!write.reason) write.reason = `按「${value}」选接近的一项，请核对`;
        } else if (key === "language") {
          write.search = value;
          write.searches = value ? [value] : [];
        } else if (key === "arrival") {
          write.kind = "arrival";
          write.search = "";
          write.searches = [];
          if (!matched || matched.status !== "filled") {
            write.status = "check";
            if (!write.reason) write.reason = `资料写「${value}」，选最短能到岗的一项`;
          }
        } else if (key === "salary" || key === "expectSalary") {
          write.kind = "salary";
          write.search = "";
          write.searches = [];
          if (!matched || matched.status !== "filled") {
            write.status = "check";
            if (!write.reason) write.reason = `资料写「${value}」，按区间选一档`;
          }
        }
        return write;
      }
      function roleSearches(value) {
        const text = String(value || "");
        const out = [];
        function add(item) {
          const word = String(item || "").trim();
          if (word && out.indexOf(word) < 0) out.push(word);
        }
        ["iOS", "Android", "前端", "后端", "算法", "测试", "运维"].forEach((word) => {
          if (text.toLowerCase().includes(word.toLowerCase())) add(word);
        });
        if (/开发|工程师|程序员/.test(text)) add("开发");
        if (/软件/.test(text)) add("软件");
        if (text && text.length <= 8) add(text);
        return out.slice(0, 4);
      }
      function industrySearches(value) {
        const text = String(value || "").trim();
        const out = [];
        function add(item) {
          if (item && out.indexOf(item) < 0) out.push(item);
        }
        if (text) add(text);
        if (/互联网|计算机|软件|开发|iOS|工程师/.test(text)) {
          ["互联网", "计算机", "软件", "IT"].forEach(add);
        }
        return out.slice(0, 4);
      }
      function skipCopy(skip) {
        if (skip === "date") return "日期控件，这一版不填";
        if (skip === "file") return "附件，这一版不传";
        if (skip === "richtext") return "富文本，这一版不填";
        if (skip === "cascade") return "省市级联，这一版不填";
        if (skip === "open") return "开放题，这一版不填";
        if (skip === "password") return "密码，这一版不填";
        if (skip === "captcha") return "验证码，这一版不填";
        if (skip === "disabled") return "这一项不能编辑";
        return "这一版不填";
      }
      function writeProfileValue(field, key, safe) {
        const value = safe[key];
        if (!hasValue(value)) return null;
        if (field.control === "select" || field.control === "radio") {
          let matched = optionMatch(key, value, field.options);
          if (!matched && key === "years" && field.options && field.options.length) {
            matched = scoreYearOption(value, field.options);
          }
          if (!matched && (key === "salary" || key === "expectSalary")) {
            matched = scoreSalaryOption(value, field.options || []);
          }
          if (!matched && key === "arrival") {
            matched = scoreArrivalOption(value, field.options || []);
          }
          if (!matched && (key === "role" || key === "expectRole")) {
            matched = scoreApproxOption(value, field.options || [], roleSearches(value));
          }
          if (!matched && (key === "industry" || key === "expectIndustry")) {
            matched = scoreApproxOption(value, field.options || [], industrySearches(value));
          }
          if (matched) return decorateSelect(field, key, value, matched);
          if (field.lazy && acceptTexts(key, value).length) return decorateSelect(field, key, value, null);
          return null;
        }
        return {
          id: field.id,
          key,
          control: "text",
          value,
          status: "filled",
          reason: "",
          copy: value,
          label: field.label
        };
      }
      function planRuleFills(fields, profile) {
        const safe = sanitizeProfile(profile);
        const list = Array.isArray(fields) ? fields : [];
        tagDateSections(list);
        const claims = [];
        list.forEach((field) => {
          if (!field || field.silent || field.skip || !field.empty || field.control === "date") return;
          const key = matchRule(field.label, field.section);
          if (!key || FIELD_KEYS.indexOf(key) < 0 || !hasValue(safe[key])) return;
          if (key === "idNo" && (isOtherPerson(field.label) || isOtherPerson(field.section))) return;
          if (normLabel(field.label) === "学位") return;
          claims.push({ field, key });
        });
        const groups = {};
        const byId = {};
        claims.forEach((claim) => {
          const group = `${claim.key}
${normLabel(claim.field.label)}`;
          groups[group] = (groups[group] || 0) + 1;
          byId[claim.field.id] = (byId[claim.field.id] || 0) + 1;
        });
        const writes = [];
        const claimedIds = {};
        claims.forEach((claim) => {
          const group = `${claim.key}
${normLabel(claim.field.label)}`;
          if (groups[group] !== 1 || byId[claim.field.id] !== 1) return;
          const write = writeProfileValue(claim.field, claim.key, safe);
          if (!write) return;
          writes.push(write);
          claimedIds[claim.field.id] = claim.key;
        });
        list.forEach((field) => {
          if (!field || field.silent || field.skip || !field.empty || field.control !== "date" || claimedIds[field.id]) return;
          const write = planDateWrite(field, safe);
          writes.push(write);
          claimedIds[field.id] = write.key || "date";
        });
        list.forEach((field) => {
          if (!field || field.silent || field.skip || !field.empty || claimedIds[field.id]) return;
          if (normLabel(field.label) !== "学位") return;
          const accept = (DEGREE_RANK[safe.degree] || []).slice();
          if (!accept.length) return;
          const listed = Array.isArray(field.options) ? field.options : [];
          const hit = accept.map((item) => listed.find((option) => normText(option) === normText(item))).find(Boolean);
          if (listed.length && !hit && !field.lazy) return;
          writes.push({
            id: field.id,
            key: "degree",
            control: field.control === "radio" ? "radio" : field.control === "select" || field.lazy ? "select" : "text",
            optionText: hit || accept[0],
            value: hit || accept[0],
            accept,
            lazy: !hit && (field.control === "select" || !!field.lazy),
            status: "check",
            reason: `资料写「${safe.degree}」，选了「${hit || accept[0]}」`,
            copy: safe.degree,
            label: field.label
          });
          claimedIds[field.id] = "degree";
        });
        list.forEach((field) => {
          if (!field || field.silent || field.skip || !field.empty || claimedIds[field.id]) return;
          const label = normLabel(field.label);
          if (label !== "到岗时间" && label !== "最快到岗" && label !== "可到岗时间") return;
          if (safe.jobStatus !== "离职") return;
          const listed = Array.isArray(field.options) ? field.options : [];
          const scored = listed.length ? scoreArrivalOption("随时到岗", listed) : null;
          const hit = scored ? scored.optionText : ARRIVAL_SOON.map((item) => listed.find((option) => normText(option) === normText(item))).find(Boolean);
          if (listed.length && !hit && !field.lazy) return;
          writes.push({
            id: field.id,
            key: "jobStatus",
            kind: "arrival",
            control: field.control === "radio" ? "radio" : "select",
            optionText: hit || ARRIVAL_SOON[0],
            accept: hit ? [hit].concat(ARRIVAL_SOON) : ARRIVAL_SOON.slice(),
            search: "",
            searches: [],
            lazy: !hit,
            status: "check",
            reason: scored && scored.reason ? scored.reason.replace("随时到岗", "离职") : "资料写「离职」，选了能马上到岗的选项",
            copy: "离职",
            label: field.label
          });
          claimedIds[field.id] = "jobStatus";
        });
        return { writes, claimedIds, profile: safe };
      }
      function emptyKeyForField(field, profile) {
        const key = matchRule(field && field.label, field && field.section);
        if (!key || FIELD_KEYS.indexOf(key) < 0) return "";
        if (hasValue(profile && profile[key])) return "";
        return key;
      }
      function resultRows(fields, profile, applied) {
        const safe = sanitizeProfile(profile);
        const done = {};
        (Array.isArray(applied) ? applied : []).forEach((item) => {
          if (item && item.id) done[item.id] = item;
        });
        const rows = [];
        (Array.isArray(fields) ? fields : []).forEach((field) => {
          if (!field || field.silent || ignoredField(field.label)) return;
          const appliedRow = done[field.id];
          if (appliedRow && appliedRow.status && appliedRow.status !== "miss") {
            rows.push({
              id: field.id,
              status: appliedRow.status,
              label: field.label || labelOf(appliedRow.key),
              text: appliedRow.key === "idNo" ? hideSecret(appliedRow.status === "check" ? appliedRow.reason || "请确认" : displayValue(appliedRow), appliedRow.copy || appliedRow.value || "") : appliedRow.status === "check" ? appliedRow.reason || "请确认" : displayValue(appliedRow),
              copy: appliedRow.copy || "",
              fix: "",
              source: appliedRow.source || "",
              learnIndex: Number.isInteger(appliedRow.learnIndex) ? appliedRow.learnIndex : -1
            });
            return;
          }
          if (appliedRow && appliedRow.status === "miss") {
            rows.push({
              id: field.id,
              status: "miss",
              label: field.label || labelOf(appliedRow.key),
              text: appliedRow.key === "idNo" ? hideSecret(appliedRow.reason || "没填上", appliedRow.copy || "") : appliedRow.reason || "没填上",
              copy: appliedRow.copy || "",
              fix: appliedRow.fix || "",
              source: appliedRow.source || "",
              learnIndex: Number.isInteger(appliedRow.learnIndex) ? appliedRow.learnIndex : -1
            });
            return;
          }
          if (!field.empty) return;
          if (field.skip) {
            rows.push({
              id: field.id,
              status: "miss",
              label: field.label || "未命名",
              text: skipCopy(field.skip),
              copy: "",
              fix: ""
            });
            return;
          }
          const emptyKey = emptyKeyForField(field, safe);
          if (emptyKey) {
            rows.push({
              id: field.id,
              status: "miss",
              label: field.label,
              text: "资料里空着",
              copy: "",
              fix: emptyKey
            });
            return;
          }
          const ruled = matchRule(field.label, field.section);
          if (ruled && FIELD_KEYS.indexOf(ruled) >= 0 && hasValue(safe[ruled]) && !isOtherPerson(field.label)) {
            rows.push({
              id: field.id,
              status: "miss",
              label: field.label,
              text: ruled === "idNo" ? hideSecret("和网页上的选项对不上", safe[ruled]) : "和网页上的选项对不上",
              copy: safe[ruled],
              fix: ""
            });
            return;
          }
          if (isOtherPerson(field.label) && /电话|手机|phone|mobile/i.test(field.label)) {
            rows.push({
              id: field.id,
              status: "miss",
              label: field.label,
              text: "不用你的手机号填",
              copy: "",
              fix: ""
            });
            return;
          }
          rows.push({
            id: field.id,
            status: "miss",
            label: field.label || "未命名",
            text: "资料里没有这一项",
            copy: "",
            fix: ""
          });
        });
        return rows;
      }
      function displayValue(row) {
        if (!row) return "";
        if (row.key === "phone") return maskPhone(row.copy || row.value || "");
        if (row.key === "idNo") return maskId(row.copy || row.value || "");
        if (row.optionText) return row.optionText;
        return row.value || row.copy || "";
      }
      function hideSecret(text, secret) {
        const raw = String(secret || "").trim();
        const shown = String(text || "");
        if (!raw) return shown;
        return shown.split(raw).join(maskId(raw));
      }
      function maskPhone(value) {
        const text = String(value || "");
        if (/^1\d{10}$/.test(text)) return `${text.slice(0, 3)}****${text.slice(7)}`;
        return text;
      }
      function meaningfulText(text) {
        return String(text || "").replace(/\s+/g, "").replace(/\uFFFD/g, "");
      }
      function normalizeResumeText(raw) {
        let text = String(raw || "").replace(/\u00a0/g, " ").replace(/\u3000/g, " ");
        text = text.replace(/(?:^|[ \t])\d{1,2}[ \t]+\/[ \t]+\d{1,2}(?=[ \t]*(?:\n|$))/g, "\n");
        let prev = "";
        while (text !== prev) {
          prev = text;
          text = text.replace(/([\u4e00-\u9fff])[ \t]+([\u4e00-\u9fff])/g, "$1$2");
          text = text.replace(/(\d)[ \t]+(\d)/g, "$1$2");
        }
        return text.replace(/[ \t]+/g, " ");
      }
      function sectionAfter(text, starts, ends) {
        let startAt = -1;
        let startLen = 0;
        starts.forEach((label) => {
          const at = text.indexOf(label);
          if (at >= 0 && (startAt < 0 || at < startAt)) {
            startAt = at;
            startLen = label.length;
          }
        });
        if (startAt < 0) return "";
        const rest = text.slice(startAt + startLen);
        let endAt = rest.length;
        ends.forEach((label) => {
          const at = rest.indexOf(label);
          if (at >= 0 && at < endAt) endAt = at;
        });
        return rest.slice(0, endAt);
      }
      function workSection(text) {
        const ends = ["专业技能", "项目经历", "项目经验", "教育经历", "教育背景", "自我评价"];
        if (text.includes("工作经历")) return sectionAfter(text, ["工作经历"], ends);
        return sectionAfter(text, ["实习经历"], ends);
      }
      function educationSection(text) {
        return sectionAfter(text, ["教育经历", "教育背景"], ["工作经历", "实习经历", "专业技能", "项目经历", "项目经验", "自我评价"]);
      }
      function firstCompany(text) {
        if (!text) return "";
        const bounded = text.match(/(?:^|[\n●•])\s*([\u4e00-\u9fffA-Za-z0-9]{2,30}(?:有限公司|股份公司|集团公司))/);
        if (bounded) return bounded[1];
        const labeled = text.match(/(?:公司|单位)[:：]\s*([\u4e00-\u9fffA-Za-z0-9]{2,30})/);
        if (labeled) return labeled[1];
        const any = text.match(/([\u4e00-\u9fffA-Za-z0-9]{2,30}(?:有限公司|股份公司|集团公司))/);
        return any ? any[1] : "";
      }
      function stripGluedCompany(chunk) {
        const source = String(chunk || "");
        const mark = source.search(/有限公司|股份公司|集团公司/);
        if (mark < 0) return source;
        let cut = -1;
        Object.keys(CITY_PARENT).forEach((city) => {
          const at = source.lastIndexOf(city, mark - 1);
          if (at < 0) return;
          const len = mark - at;
          if (len < city.length + 2 || len > 24) return;
          if (cut < 0 || at > cut) cut = at;
        });
        if (cut > 0) return source.slice(0, cut);
        const titled = source.match(/^(.+?(?:工程师|架构师|设计师|分析师|实习生|程序员|负责人|经理|总监|主管|专员|顾问))/);
        if (titled && titled[1].length >= 2 && titled[1].length < mark) return titled[1];
        return source;
      }
      function titleBesideCompany(text, company) {
        if (!text || !company) return "";
        const at = text.indexOf(company);
        if (at < 0) return "";
        let rest = text.slice(at + company.length);
        rest = rest.replace(/^\s*[（(][^）)\n]{0,60}[）)]/, "");
        rest = rest.replace(/^\s*\d{4}\s*[.\-/年]\s*\d{0,2}\s*[-–—~至到]+\s*(?:\d{4}\s*[.\-/年]\s*\d{0,2}|至今|现在)/, "");
        let chunk = (rest.split(/[●•・\n]/)[0] || "").split(/[（(]/)[0] || "";
        chunk = stripGluedCompany(chunk);
        chunk = chunk.replace(/^[\s|：:，,；;]+/, "").replace(/[\s|：:，,；;]+$/, "").trim();
        if (chunk.length < 2 || chunk.length > 30) return "";
        if (/有限公司|股份公司|集团公司|专业技能|教育经历|项目经历|工作经历/.test(chunk)) return "";
        if (/^[\d\s./\-–—]+$/.test(chunk)) return "";
        return chunk;
      }
      function formatRange(start, end) {
        return `${String(start).replace(/\s+/g, "")} – ${String(end).replace(/\s+/g, "")}`;
      }
      function firstRange(text) {
        if (!text) return "";
        const month = text.match(/(\d{4}\s*[.\-/年]\s*\d{1,2})\s*[-–—~至到]+\s*(\d{4}\s*[.\-/年]\s*\d{1,2}|至今|现在)/);
        if (month) return formatRange(month[1], month[2]);
        const year = text.match(/(?:^|[^\d])(\d{4})\s*[-–—~至到]+\s*(\d{4}|至今|现在)(?!\d)/);
        if (year) return formatRange(year[1], year[2]);
        return "";
      }
      function allMonthRanges(text) {
        const ranges = [];
        const rangeRe = /(\d{4}\s*[.\-/年]\s*\d{1,2})\s*[-–—~至到]+\s*(\d{4}\s*[.\-/年]\s*\d{1,2}|至今|现在)/g;
        let rangeMatch = rangeRe.exec(String(text || ""));
        while (rangeMatch) {
          ranges.push(formatRange(rangeMatch[1], rangeMatch[2]));
          rangeMatch = rangeRe.exec(String(text || ""));
        }
        return ranges;
      }
      function degreeIn(text) {
        const found = String(text || "").match(/博士研究生|硕士研究生|博士|硕士|本科|大专|专科/);
        if (!found) return "";
        if (found[0] === "博士研究生" || found[0] === "博士") return "博士";
        if (found[0] === "硕士研究生" || found[0] === "硕士") return "硕士";
        if (found[0] === "专科" || found[0] === "大专") return "大专";
        return "本科";
      }
      function highestDegree(text) {
        const order = ["博士", "硕士", "本科", "大专"];
        let found = "";
        order.some((item) => {
          if (String(text || "").includes(item)) {
            found = item;
            return true;
          }
          return false;
        });
        return found;
      }
      function firstSchool(text) {
        const school = String(text || "").match(/([\u4e00-\u9fffA-Za-z]{2,20}(?:大学|学院))/);
        return school ? school[1] : "";
      }
      function labeledMajor(text) {
        const major = String(text || "").match(/专业(?!技能|知识|能力|课程)[:：\s]+([\u4e00-\u9fffA-Za-z0-9]{2,20})/);
        return major ? major[1] : "";
      }
      function majorBesideSchool(text) {
        const line = String(text || "").match(/(?:大学|学院)\s*(?:统招|全日制|非全日制|自考)?\s*(?:博士研究生|硕士研究生|博士|硕士|本科|大专|专科)?\s*([\u4e00-\u9fffA-Za-z]{2,20})/);
        if (!line) return "";
        const major = line[1];
        if (/^(博士|硕士|本科|大专|专科|学士|研究生|统招|全日制|教育|工作|项目)/.test(major)) return "";
        return major;
      }
      function maskId(value) {
        const text = String(value || "").replace(/\s+/g, "");
        if (!text) return "";
        if (text.length < 8) return "已填写";
        return `${text.slice(0, 3)}****${text.slice(-4)}`;
      }
      function emptySources() {
        const sources = {};
        FIELD_KEYS.forEach((key) => {
          sources[key] = "";
        });
        return sources;
      }
      function normalizeSources(profile, sources) {
        const safe = sanitizeProfile(profile);
        const out = emptySources();
        const incoming = sources && typeof sources === "object" ? sources : null;
        FIELD_KEYS.forEach((key) => {
          if (incoming && (incoming[key] === "user" || incoming[key] === "pdf")) out[key] = incoming[key];
          else if (!incoming && hasValue(safe[key])) out[key] = "user";
        });
        return { profile: safe, sources: out };
      }
      function mergePdfProfile(savedProfile, savedSources, extracted) {
        const saved = sanitizeProfile(savedProfile);
        const found = sanitizeProfile(extracted);
        const prev = savedSources && typeof savedSources === "object" ? savedSources : {};
        const sources = {};
        FIELD_KEYS.forEach((key) => {
          const origin = prev[key] === "user" || prev[key] === "pdf" ? prev[key] : "";
          if (hasValue(found[key])) {
            saved[key] = found[key];
            sources[key] = "pdf";
            return;
          }
          if (origin === "user") {
            sources[key] = "user";
            return;
          }
          saved[key] = "";
          sources[key] = "";
        });
        return { profile: saved, sources };
      }
      var ID_EXTRACT_LABELS = ["身份证号码", "身份证号", "证件号码", "身份证", "证件号"];
      function extractLabeledId(text) {
        const lines = String(text || "").split(/\n/);
        for (let i = 0; i < lines.length; i += 1) {
          const line = lines[i];
          for (let n = 0; n < ID_EXTRACT_LABELS.length; n += 1) {
            const label = ID_EXTRACT_LABELS[n];
            let from = 0;
            while (from < line.length) {
              const at = line.indexOf(label, from);
              if (at < 0) break;
              const before = line.slice(Math.max(0, at - 20), at);
              if (/紧急联系人|推荐人|家长|父亲|母亲|父母|监护人/.test(before)) {
                from = at + label.length;
                continue;
              }
              const windowText = line.slice(at + label.length, at + label.length + 40);
              const cleaned = windowText.replace(/[\s-]/g, "");
              const hit = cleaned.match(/[0-9]{17}[0-9Xx]|[0-9]{15}/);
              if (hit) return hit[0].toUpperCase();
              from = at + label.length;
            }
          }
        }
        return "";
      }
      function extractProfileFromText(raw) {
        const profile = emptyProfile();
        const compact = normalizeResumeText(raw);
        const work = workSection(compact);
        const edu = educationSection(compact);
        const phone = compact.match(/1[3-9]\d{9}/);
        if (phone) profile.phone = phone[0];
        const email = compact.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
        if (email) profile.email = email[0];
        const gender = compact.match(/(?:性别|个人信息)[:：\s]*([男女])/);
        if (gender) profile.gender = gender[1];
        const named = compact.match(/姓名[:：\s]*([\u4e00-\u9fff·]{2,8})/);
        if (named) profile.name = named[1];
        else {
          const first = compact.split(/\n/).map((line) => line.trim()).find(Boolean) || "";
          if (/^[\u4e00-\u9fff·]{2,4}$/.test(first)) profile.name = first;
          else {
            const lead = first.match(/^([\u4e00-\u9fff·]{2,4})\s+\S/);
            if (lead) profile.name = lead[1];
          }
        }
        ["中共预备党员", "中共党员", "共青团员", "民主党派", "群众"].some((item) => {
          if (compact.includes(item)) {
            profile.politics = item;
            return true;
          }
          return false;
        });
        const gpa = compact.match(/绩点[:：\s]*([0-9]+(?:\.[0-9]+)?(?:\s*[/／]\s*[0-9]+(?:\.[0-9]+)?)?)/);
        if (gpa) profile.gpa = gpa[1].replace(/\s+/g, " ").trim();
        profile.degree = degreeIn(edu) || highestDegree(compact);
        profile.school = firstSchool(edu) || firstSchool(compact);
        profile.major = labeledMajor(edu) || majorBesideSchool(edu) || labeledMajor(compact);
        const company = firstCompany(work) || firstCompany(compact);
        if (company) profile.company = company;
        const title = compact.match(/(?:职位|岗位|职务)(?!描述)[:：\s]+([\u4e00-\u9fffA-Za-z0-9+.#]{2,24})/);
        if (title) profile.title = title[1];
        else profile.title = titleBesideCompany(work || compact, company);
        const eduRange = firstRange(edu);
        const workRange = firstRange(work);
        if (eduRange) profile.eduRange = eduRange;
        if (workRange) profile.workRange = workRange;
        if (!work && !edu) {
          const ranges = allMonthRanges(compact);
          if (ranges[0]) profile.eduRange = ranges[0];
          if (ranges[1]) profile.workRange = ranges[1];
        }
        const intent = compact.match(/求职意向\s*[:：]\s*(.+?)(?=\s*(?:个人信息|工作经历|教育经历|学历[:：]|个人优势|工作经验|$))/);
        if (intent) profile.intent = intent[1].replace(/\s+/g, " ").trim();
        const years = compact.match(/(?:工作经验|工作年限|从业年限)\s*[:：]?\s*(\d{1,2})\s*年/);
        if (years) profile.years = `${years[1]}年`;
        const birth = compact.match(/(?:出生日期|出生年月|生日)\s*[:：]?\s*(\d{4}\s*[.\-/年]\s*\d{1,2}(?:\s*[.\-/月]\s*\d{1,2})?)/);
        if (birth) profile.birthday = birth[1].replace(/\s+/g, "");
        else {
          const brief = compact.match(/[男女]\s*[|｜/]\s*(\d{4})(?!\d)/);
          if (brief) profile.birthday = brief[1];
        }
        if (/就职状态\s*[:：]?\s*离职|目前离职|已离职/.test(compact)) profile.jobStatus = "离职";
        else if (/就职状态\s*[:：]?\s*在职|目前在职/.test(compact)) profile.jobStatus = "在职";
        if (/英语/.test(compact)) profile.language = "英语";
        else if (/日语/.test(compact)) profile.language = "日语";
        if (profile.language === "英语") {
          if (/精通英语|英语精通/.test(compact)) profile.langLevel = "精通";
          else if (/优秀的英语|英语优秀|流利|CET-?\s*6|英语六级|大学英语六级/.test(compact)) profile.langLevel = "熟练";
          else if (/CET-?\s*4|英语四级|英语良好/.test(compact)) profile.langLevel = "良好";
        }
        const dutyAt = compact.search(/职责描述\s*[:：]/);
        if (dutyAt >= 0) {
          let duty = compact.slice(dutyAt).replace(/^职责描述\s*[:：]\s*/, "");
          const dutyEnd = duty.search(/技术概括|项目成就|开发环境|教育经历|专业技能/);
          if (dutyEnd > 20) duty = duty.slice(0, dutyEnd);
          profile.duties = duty.replace(/\s+/g, " ").replace(/\s*([、，。；：）])/g, "$1").replace(/([、，。；：])\s+/g, "$1").replace(/（\s*/g, "（").trim();
        }
        profile.city = cityFromCompany(profile.company);
        if (profile.title) profile.role = profile.title;
        if (profile.intent) profile.expectRole = profile.intent;
        const tradeHint = `${profile.title || ""} ${profile.intent || ""} ${profile.role || ""}`;
        if (!profile.industry && /iOS|Android|前端|后端|全栈|算法|开发|软件|工程师|程序员|测试|运维/.test(tradeHint)) {
          profile.industry = "互联网";
        }
        if (!profile.expectIndustry && profile.industry) profile.expectIndustry = profile.industry;
        if (!profile.expectCity && profile.city) profile.expectCity = profile.city;
        profile.idNo = extractLabeledId(compact);
        return sanitizeProfile(profile);
      }
      module.exports = {
        PDF_MAX_BYTES,
        PDF_MAX_PAGES,
        MIN_TEXT_CHARS,
        SECTIONS,
        ALL_FIELDS,
        FIELD_KEYS,
        LOCAL_KEYS,
        HINT_KEYS,
        RECRUIT_HOST_SUFFIXES,
        ID_LABELS,
        labelOf,
        emptyProfile,
        emptySources,
        hasValue,
        filledKeys,
        sanitizeProfile,
        normalizeSources,
        mergePdfProfile,
        limitMessage,
        matchRule,
        unmatchedLabels,
        isOtherPerson,
        isRecruitHost,
        classifyPage,
        optionMatch,
        ignoredField,
        userFillsId,
        normText,
        moneyYuan,
        salaryYuan,
        salaryBand,
        arrivalDays,
        scoreYearOption,
        scoreSalaryOption,
        scoreArrivalOption,
        scoreApproxOption,
        parsePoint,
        rangePoint,
        formatDate,
        formatMonth,
        joinMonthRange,
        DEFAULT_BIRTHDAY: "2004-01-01",
        planRuleFills,
        resultRows,
        maskPhone,
        maskId,
        meaningfulText,
        extractProfileFromText
      };
    }
  });

  // src/page.js
  var require_page = __commonJS({
    "src/page.js"(exports, module) {
      "use strict";
      var {
        normText,
        moneyYuan,
        salaryYuan,
        salaryBand,
        arrivalDays,
        scoreYearOption,
        scoreSalaryOption,
        scoreArrivalOption,
        scoreApproxOption
      } = require_core();
      function cssEscape(value) {
        const api = typeof CSS !== "undefined" && CSS && CSS.escape || typeof window !== "undefined" && window.CSS && window.CSS.escape;
        if (api) return api.call(typeof CSS !== "undefined" && CSS && CSS.escape ? CSS : window.CSS, String(value));
        return String(value).replace(/[^a-zA-Z0-9_-]/g, (ch) => `\\${ch}`);
      }
      function collectPageFields() {
        function clean(value) {
          return String(value || "").replace(/\s+/g, " ").replace(/^\s*[*:：:]+|[*:：:]\s*$/g, "").trim();
        }
        function visible(el) {
          if (!el || !el.isConnected) return false;
          const style = window.getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
          if (el.getAttribute("aria-hidden") === "true") return false;
          const rect = el.getBoundingClientRect();
          if (rect.width < 2 || rect.height < 2) return false;
          const parked = style.position === "absolute" || style.position === "fixed";
          if (parked && (rect.left < -200 || rect.top < -200)) return false;
          return true;
        }
        function textOf(node) {
          if (!node) return "";
          const clone = node.cloneNode(true);
          clone.querySelectorAll("input, select, textarea, button").forEach((child) => child.remove());
          return clean(clone.innerText || clone.textContent || "");
        }
        function cellLabel(el) {
          const cell = el.closest("td, th");
          if (!cell || !cell.previousElementSibling) return "";
          const text = textOf(cell.previousElementSibling);
          return text && text.length <= 40 ? text : "";
        }
        function boundLabel(el) {
          if (!el.id) return "";
          const root = el.getRootNode && el.getRootNode();
          const bound = root && root.querySelector ? root.querySelector(`label[for="${cssEscape(el.id)}"]`) : null;
          return textOf(bound);
        }
        function placeholderOption(text) {
          const coreText = clean(text).replace(/^[-—–\s]+|[-—–\s]+$/g, "");
          return !coreText || /^请选择|^请填|^select$|^choose$/i.test(coreText);
        }
        function labelFor(el) {
          const type = (el.getAttribute("type") || "").toLowerCase();
          if (type !== "radio" && type !== "checkbox") {
            const boundText = boundLabel(el);
            if (boundText) return boundText;
          }
          const wrap = el.closest("label");
          const wrapText = textOf(wrap);
          if (wrapText && wrapText.length <= 40) return wrapText;
          const aria = clean(el.getAttribute("aria-label") || "");
          if (aria) return aria;
          const labelledBy = el.getAttribute("aria-labelledby");
          if (labelledBy) {
            const joined = labelledBy.split(/\s+/).map((id) => textOf(document.getElementById(id))).filter(Boolean).join(" ");
            if (clean(joined)) return clean(joined);
          }
          const group = el.closest(".form-group, .form-item, .field, fieldset, .ant-form-item, .el-form-item");
          if (group) {
            const labels = group.querySelectorAll("label, legend, .form-item__text, .label, .form-label");
            for (let i = 0; i < labels.length; i += 1) {
              if (labels[i].querySelector("input, select, textarea")) continue;
              const text = textOf(labels[i]);
              if (text && text.length <= 40) return text;
            }
          }
          const prev = el.previousElementSibling;
          if (prev && !prev.matches("input, select, textarea, button")) {
            const text = textOf(prev);
            if (text && text.length <= 40) return text;
          }
          const fromCell = cellLabel(el);
          if (fromCell) return fromCell;
          const placeholder = clean(el.getAttribute("placeholder") || "");
          if (placeholder && !/^请输入|^请选择|^please|^enter|^select/i.test(placeholder)) return placeholder;
          return "";
        }
        function groupLabel(el) {
          const fromCell = cellLabel(el);
          if (fromCell) return fromCell;
          const group = el.closest(".form-group, .form-item, .field, fieldset");
          if (group) {
            const labels = group.querySelectorAll("label, legend, .form-item__text");
            for (let i = 0; i < labels.length; i += 1) {
              if (labels[i].querySelector("input, select, textarea")) continue;
              const text = textOf(labels[i]);
              if (text) return text;
            }
          }
          return labelFor(el);
        }
        function optionText(el) {
          const bound = boundLabel(el);
          if (bound) return bound;
          const wrap = el.closest("label");
          return textOf(wrap) || clean(el.value);
        }
        function ignoredLabel(label) {
          return /推荐码|内推码/.test(String(label || "").replace(/\s+/g, "").replace(/[*:：:（）()【】[\]·]/g, ""));
        }
        function honeypot(el) {
          const blob = `${el.name || ""} ${el.id || ""} ${el.className || ""}`;
          return /honeypot|honey-pot|hpfield|bot-field/i.test(blob);
        }
        function dateLike(el) {
          const type = (el.getAttribute("type") || "").toLowerCase();
          if (/^(date|month|datetime-local|time|week)$/.test(type)) return true;
          const blob = `${el.className || ""} ${el.name || ""} ${el.id || ""}`;
          return /wdate|laydate|ant-picker|el-date|datepicker/i.test(blob);
        }
        function calendarLabel(label) {
          return /出生日期|生日|出生年月|开始时间|结束时间|入学时间|毕业时间|入职时间|离职时间/.test(label);
        }
        function sectionOf(el) {
          const re = /个人信息|求职意向|投递意向|教育经历|工作经历|实习经历|项目经历|语言能力|培训经历|技能证书/;
          let node = el;
          for (let depth = 0; node && depth < 12; depth += 1) {
            let prev = node.previousElementSibling;
            for (let steps = 0; prev && steps < 10; steps += 1) {
              const compact = textOf(prev).replace(/\s+/g, "");
              if (compact && compact.length <= 12) {
                const hit = compact.match(re);
                if (hit) return hit[0];
              }
              prev = prev.previousElementSibling;
            }
            node = node.parentElement;
          }
          return "";
        }
        function cascade(label) {
          return /籍贯|生源地|户口|省市区|所在省|所在市|所在区|省份|省\/州|省\/市/.test(label);
        }
        function openQuestion(label) {
          return /为什么|自我评价|自荐|简述|求职信|个人介绍|个人简介|职业规划|cover letter/i.test(label);
        }
        function richText(el) {
          if (el.getAttribute("contenteditable") === "true" && !/^(input|textarea|select)$/i.test(el.tagName)) return true;
          const blob = `${el.className || ""} ${el.id || ""}`;
          return /ueditor|edui-body|ql-editor|tox-edit|w-e-text/i.test(blob);
        }
        function requiredOf(el, label) {
          return el.required || el.getAttribute("aria-required") === "true" || /必填|\*/.test(label);
        }
        function emptyControl(el, control) {
          if (control === "radio") return true;
          if (control === "select") {
            const selected = el.options && el.options[el.selectedIndex];
            const text = clean(selected && (selected.text || selected.label) || "");
            return !el.value || placeholderOption(text);
          }
          return !String(el.value || "").trim();
        }
        const fields = [];
        const seenRadio = /* @__PURE__ */ new Set();
        let seq = 0;
        function push(el, extra) {
          seq += 1;
          const id = `f${seq}`;
          el.setAttribute("data-gj-na", id);
          fields.push(Object.assign({ id, section: extra.section || sectionOf(el) }, extra));
        }
        function visit(el) {
          if (!el || el.nodeType !== 1) return;
          const tag = el.tagName;
          if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || el.getAttribute("contenteditable") === "true") {
            if (!visible(el)) return;
            if (honeypot(el)) {
              push(el, { label: labelFor(el) || "未命名", skip: "honeypot", silent: false, empty: true, options: [], control: "skip", required: false });
              return;
            }
            const type = (el.getAttribute("type") || "").toLowerCase();
            if (type === "hidden" || type === "password" || type === "submit" || type === "button" || type === "reset" || type === "image") {
              if (type === "password") push(el, { label: labelFor(el) || "密码", skip: "password", silent: false, empty: true, options: [], control: "skip", required: false });
              return;
            }
            const phoenixSelect = /phoenix-select__input/.test(String(el.className || ""));
            if (phoenixSelect) {
              const box = el.closest(".phoenix-select");
              const first = box && box.querySelector("input.phoenix-select__input");
              if (first && first !== el) return;
            }
            if (type === "radio") {
              const name = el.name || el.id || `radio-${seq}`;
              if (seenRadio.has(name)) return;
              seenRadio.add(name);
              const root = el.getRootNode && el.getRootNode();
              const radios = name && root && root.querySelectorAll ? Array.from(root.querySelectorAll(`input[type="radio"][name="${cssEscape(name)}"]`)) : [el];
              const visibleRadios = radios.filter((item) => visible(item));
              if (!visibleRadios.length) return;
              const label2 = groupLabel(visibleRadios[0]);
              if (ignoredLabel(label2)) return;
              const options2 = visibleRadios.map(optionText).filter(Boolean).slice(0, 40);
              const checked = visibleRadios.some((item) => item.checked);
              visibleRadios.forEach((item) => item.setAttribute("data-gj-na", ""));
              seq += 1;
              const id = `f${seq}`;
              visibleRadios.forEach((item) => item.setAttribute("data-gj-na", id));
              let skip2 = "";
              if (dateLike(visibleRadios[0])) skip2 = "date";
              else if (cascade(label2)) skip2 = "cascade";
              else if (openQuestion(label2)) skip2 = "open";
              fields.push({
                id,
                label: label2,
                section: sectionOf(visibleRadios[0]),
                skip: skip2,
                silent: false,
                empty: !checked,
                options: options2,
                control: skip2 ? "skip" : "radio",
                required: requiredOf(visibleRadios[0], label2)
              });
              return;
            }
            if (type === "checkbox") return;
            const label = labelFor(el);
            if (ignoredLabel(label)) return;
            const isDate = dateLike(el) || phoenixSelect && calendarLabel(label);
            let skip = "";
            let silent = false;
            if (type === "file") skip = "file";
            else if (richText(el)) skip = "richtext";
            else if (cascade(label)) skip = "cascade";
            else if (openQuestion(label)) skip = "open";
            else if (/验证码|captcha|verifycode/i.test(`${label} ${el.name || ""} ${el.id || ""}`)) {
              skip = "captcha";
            } else if (el.disabled) skip = "disabled";
            const control = skip ? "skip" : isDate ? "date" : phoenixSelect || tag === "SELECT" ? "select" : "text";
            const options = tag === "SELECT" ? Array.from(el.options || []).map((option) => clean(option.text || option.label || "")).filter((text) => text && !placeholderOption(text)).slice(0, 40) : [];
            push(el, {
              label,
              skip,
              silent,
              empty: emptyControl(el, control === "select" ? "select" : "text"),
              options,
              control,
              required: requiredOf(el, label),
              lazy: phoenixSelect && !skip && !isDate
            });
            return;
          }
        }
        function walk(root) {
          if (!root || !root.querySelectorAll) return;
          root.querySelectorAll('input, select, textarea, [contenteditable="true"]').forEach(visit);
          root.querySelectorAll(".phoenix-radio-group").forEach((group) => {
            if (group.querySelector('input[type="radio"]') || !visible(group)) return;
            const items = Array.from(group.querySelectorAll(".phoenix-radio")).filter((item) => visible(item));
            if (!items.length) return;
            const label = groupLabel(items[0]);
            if (ignoredLabel(label)) return;
            const options = items.map((item) => textOf(item.querySelector(".phoenix-radio__radio-text") || item)).filter(Boolean).slice(0, 40);
            const checked = items.some((item) => /checked/.test(String(item.className || "")) || item.getAttribute("aria-checked") === "true");
            seq += 1;
            const id = `f${seq}`;
            items.forEach((item) => item.setAttribute("data-gj-na", id));
            let skip = "";
            if (cascade(label)) skip = "cascade";
            else if (openQuestion(label)) skip = "open";
            fields.push({
              id,
              label,
              section: sectionOf(items[0]),
              skip,
              silent: false,
              empty: !checked,
              options,
              control: skip ? "skip" : "radio",
              required: requiredOf(items[0], label),
              lazy: false
            });
          });
          root.querySelectorAll(".edui-body, .ql-editor, .tox-edit-area, .w-e-text").forEach((el) => {
            if (!visible(el) || el.getAttribute("data-gj-na")) return;
            if (el.querySelector("input, select, textarea")) return;
            const label = labelFor(el);
            const skip = openQuestion(label) ? "open" : "richtext";
            push(el, {
              label: label || "未命名",
              skip,
              silent: false,
              empty: true,
              options: [],
              control: "skip",
              required: requiredOf(el, label)
            });
          });
          root.querySelectorAll("*").forEach((el) => {
            if (el.shadowRoot) walk(el.shadowRoot);
          });
        }
        walk(document);
        const sample = String(document.body && document.body.innerText || "").slice(0, 1500);
        const title = document.title || "";
        const fillable = fields.filter((field) => !field.silent && !field.skip).length;
        const challenge = /安全验证|人机验证|滑动验证|请完成验证|访问验证/.test(`${title}
${sample}`) && fillable < 3;
        return { fields, challenge };
      }
      function applyPageWrites(writes) {
        function clean(value) {
          return String(value || "").replace(/\s+/g, " ").trim();
        }
        function sleep(ms) {
          return new Promise((resolve) => {
            setTimeout(resolve, ms);
          });
        }
        function setValue(el, value) {
          const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
          const desc = Object.getOwnPropertyDescriptor(proto, "value");
          if (desc && desc.set) desc.set.call(el, value);
          else el.value = value;
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        }
        function find(id) {
          const out = [];
          function walk(root) {
            if (!root || !root.querySelectorAll) return;
            root.querySelectorAll(`[data-gj-na="${id}"]`).forEach((el) => out.push(el));
            root.querySelectorAll("*").forEach((el) => {
              if (el.shadowRoot) walk(el.shadowRoot);
            });
          }
          walk(document);
          return out;
        }
        function optionLabel(item) {
          const root = item.getRootNode && item.getRootNode();
          const bound = item.id && root && root.querySelector ? root.querySelector(`label[for="${cssEscape(item.id)}"]`) : null;
          const own = clean(item.innerText || item.textContent || "");
          const wrap = item.closest && item.closest("label");
          const wrapText = wrap ? clean(wrap.innerText || wrap.textContent || "") : "";
          return clean(bound && (bound.innerText || bound.textContent) || (own && own.length <= 20 ? own : "") || wrapText || item.value);
        }
        function selectBox(el, label) {
          const want = clean(label || "");
          if (want) {
            const titles = Array.from(document.querySelectorAll("label, span, div, p")).filter((node) => {
              if (node.querySelector && node.querySelector("input, textarea, select, .phoenix-select")) return false;
              if (clean(node.innerText || node.textContent || "") !== want) return false;
              const rect = node.getBoundingClientRect();
              return rect.width > 8 && rect.height > 8;
            });
            for (let t = 0; t < titles.length; t += 1) {
              let cur = titles[t];
              for (let n = 0; n < 4 && cur; n += 1) {
                const next = cur.nextElementSibling;
                if (next && next.classList && next.classList.contains("phoenix-select")) return next;
                if (next && next.querySelector && next.getBoundingClientRect().height < 90) {
                  const found = next.querySelector(".phoenix-select");
                  if (found) return found;
                }
                cur = cur.parentElement;
              }
            }
          }
          if (el && el.isConnected && el.closest) {
            const own = el.closest(".phoenix-select");
            if (own && own.isConnected) return own;
          }
          return null;
        }
        function phoenixShown(el, label) {
          const box = selectBox(el, label);
          if (!box) return el && el.isConnected ? clean(el.value) : "";
          const tags = Array.from(box.querySelectorAll(".phoenix-select__tagText, .phoenix-select__tag, .phoenix-select__single, .phoenix-select__selection"));
          const tagText = tags.map((node) => clean(node.innerText || node.textContent || "")).find((text) => text.length >= 2 && !/^请选择|^请输入|^搜索/.test(text));
          if (tagText) return tagText;
          const lines = clean(box.innerText || "").split(/\s+/).filter((item) => item.length >= 2 && !/^请选择|^请输入|^搜索/.test(item));
          if (lines.length) return lines[0];
          const input = box.querySelector("input, textarea");
          return input && input.isConnected ? clean(input.value) : "";
        }
        function acceptedShown(shown, picked, write) {
          const text = clean(shown);
          if (!text || /^请选择|^请输入|^搜索/.test(text)) return false;
          if (picked && shownMatches(text, picked)) return true;
          const keys = [write && write.search, write && write.copy, write && write.optionText].concat(write && write.searches || []);
          return keys.some((key) => {
            const item = clean(key);
            return item.length >= 2 && (text.indexOf(item) >= 0 || item.indexOf(text) >= 0);
          });
        }
        async function waitShown(el, picked, write) {
          const label = write && write.label;
          let shown = "";
          for (let i = 0; i < 12; i += 1) {
            shown = phoenixShown(el, label);
            if (acceptedShown(shown, picked, write)) return shown;
            await sleep(120);
          }
          return phoenixShown(el, label);
        }
        function popupRoot() {
          const nodes = Array.from(document.querySelectorAll(
            ".phoenix-selectList, .constant-main-selector-container, .common-unmodeled-layer, .phoenix-select__dropdown, .phoenix-unmodeled-layer"
          )).filter((node) => {
            const rect = node.getBoundingClientRect();
            return rect.width > 80 && rect.height > 40 && rect.bottom > 0 && rect.top < window.innerHeight + 40;
          });
          const outer = nodes.filter((node) => !nodes.some((other) => other !== node && other.contains(node)));
          if (outer.length) return outer[outer.length - 1];
          let best = null;
          let bestArea = Infinity;
          Array.from(document.querySelectorAll("div")).forEach((node) => {
            const rect = node.getBoundingClientRect();
            if (rect.width < 200 || rect.height < 120 || rect.width > 920 || rect.height > 680) return;
            if (rect.bottom < 0 || rect.top > window.innerHeight) return;
            const text = node.innerText || "";
            if (text.length > 2500 || !/确定/.test(text) || !/取消/.test(text)) return;
            const area = rect.width * rect.height;
            if (area >= bestArea) return;
            best = node;
            bestArea = area;
          });
          return best;
        }
        function choiceNodes() {
          const root = popupRoot() || document;
          const popup = popupRoot();
          const out = [];
          Array.from(root.querySelectorAll("li, div, span, td, a, label")).forEach((node) => {
            const text = clean(node.innerText || node.textContent || "");
            if (!text || text.length > 48) return;
            if (node.children && node.children.length > 8) return;
            const rect = node.getBoundingClientRect();
            if (rect.width < 16 || rect.height < 12 || rect.height > 72) return;
            const inside = popup && popup.contains(node);
            if (!inside && (rect.bottom < 0 || rect.top > window.innerHeight + 80)) return;
            out.push({ node, text, area: rect.width * rect.height });
          });
          return out;
        }
        function primaryLabel(text) {
          const line = clean(text).split("\n")[0];
          const parts = line.split(/\s+/).filter(Boolean);
          return parts[0] || "";
        }
        function findOpenOption(accept) {
          const wants = (Array.isArray(accept) ? accept : []).map(clean).filter(Boolean);
          const nodes = choiceNodes();
          for (let i = 0; i < wants.length; i += 1) {
            let best = null;
            let bestArea = Infinity;
            nodes.forEach((item) => {
              if (item.text !== wants[i] && primaryLabel(item.text) !== wants[i]) return;
              if (item.area >= bestArea) return;
              best = item.node;
              bestArea = item.area;
            });
            if (best) return best;
          }
          return null;
        }
        function openChoiceTexts() {
          const seen = {};
          const out = [];
          choiceNodes().forEach((item) => {
            if (seen[item.text]) return;
            seen[item.text] = true;
            out.push(item.text);
          });
          return out;
        }
        function closePopup() {
          document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
          document.body.click();
        }
        async function openSelect(el) {
          const box = el.closest && el.closest(".phoenix-select") || el;
          try {
            box.scrollIntoView({ block: "center" });
          } catch (_) {
          }
          await sleep(40);
          box.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
          box.click();
          await sleep(80);
        }
        function findPopupSearch(el) {
          const scopes = [];
          const popup = popupRoot();
          if (popup) scopes.push(popup);
          scopes.push(document);
          for (let s = 0; s < scopes.length; s += 1) {
            const found = Array.from(scopes[s].querySelectorAll("input, textarea")).find((input) => {
              if (input === el) return false;
              const placeholder = input.getAttribute("placeholder") || "";
              const cls = String(input.className || "");
              if (!/搜索/.test(placeholder) && !/search/i.test(cls)) return false;
              const rect = input.getBoundingClientRect();
              return rect.width > 40 && rect.height > 10 && rect.bottom > 0 && rect.top < window.innerHeight + 20 && rect.left > -20;
            });
            if (found) return found;
          }
          return null;
        }
        function confirmButton() {
          const root = popupRoot();
          if (!root) return null;
          let best = null;
          let bestScore = Infinity;
          Array.from(root.querySelectorAll("button, a, span, div")).forEach((node) => {
            const text = clean(node.innerText || node.textContent || "");
            if (text !== "确定" && text !== "确认") return;
            const rect = node.getBoundingClientRect();
            const props = reactProps(node);
            const hasHandler = props && typeof props.onClick === "function";
            if (!hasHandler && (rect.width < 36 || rect.width > 220 || rect.height < 16 || rect.height > 72)) return;
            if (hasHandler && (rect.width < 16 || rect.width > 220 || rect.height < 12 || rect.height > 72)) return;
            if (rect.bottom < -80) return;
            const score = (hasHandler ? 0 : 1e5) + rect.width * rect.height;
            if (score < bestScore) {
              best = node;
              bestScore = score;
            }
          });
          return best;
        }
        async function typePopupSearch(el, text) {
          const input = findPopupSearch(el);
          if (!input) return false;
          input.focus();
          input.click();
          setValue(input, "");
          await sleep(30);
          setValue(input, text);
          input.dispatchEvent(new InputEvent("input", { bubbles: true, data: text, inputType: "insertText" }));
          const wanted = clean(text);
          for (let i = 0; i < 12; i += 1) {
            await sleep(100);
            const texts = openChoiceTexts();
            const banner = popupRoot() && /搜索结果/.test(popupRoot().innerText || "");
            if (wanted && texts.some((item) => item.indexOf(wanted) >= 0) && (banner || texts.length <= 8)) break;
          }
          return true;
        }
        function listScroller() {
          const root = popupRoot();
          if (!root) return null;
          const boxes = Array.from(root.querySelectorAll("div, ul")).filter((node) => {
            const style = window.getComputedStyle(node);
            const rect = node.getBoundingClientRect();
            const scrolls = style.overflowY === "auto" || style.overflowY === "scroll" || style.overflowY === "hidden" || node.scrollHeight > node.clientHeight + 8;
            return scrolls && node.scrollHeight > node.clientHeight + 8 && rect.height > 80 && rect.height < 520 && rect.width > 80;
          });
          boxes.sort((a, b) => b.scrollHeight - b.clientHeight - (a.scrollHeight - a.clientHeight));
          return boxes.length ? boxes[0] : null;
        }
        async function scrollFor(accept) {
          let hit = findOpenOption(accept);
          if (hit) return hit;
          const box = listScroller();
          if (!box) return null;
          box.scrollTop = 0;
          await sleep(160);
          hit = findOpenOption(accept);
          const steps = Math.min(40, Math.max(8, Math.ceil((box.scrollHeight || 0) / 120)));
          for (let i = 0; i < steps && !hit; i += 1) {
            box.scrollTop += 120;
            await sleep(160);
            hit = findOpenOption(accept);
          }
          return hit;
        }
        function yearHit(write) {
          if (write.kind !== "years" || typeof scoreYearOption !== "function") return null;
          const scored = scoreYearOption(write.copy || write.optionText, openChoiceTexts());
          return scored ? findOpenOption([scored.optionText]) : null;
        }
        function scoredHit(write) {
          const texts = openChoiceTexts();
          let scored = null;
          if (write.kind === "salary" && typeof scoreSalaryOption === "function") {
            scored = scoreSalaryOption(write.copy || write.optionText, texts);
          } else if (write.kind === "arrival" && typeof scoreArrivalOption === "function") {
            const fromCopy = write.copy ? scoreArrivalOption(write.copy, texts) : null;
            if (fromCopy) scored = fromCopy;
            else if (!write.copy || typeof arrivalDays !== "function" || arrivalDays(write.copy) == null) {
              scored = scoreArrivalOption(write.optionText || "随时到岗", texts) || scoreArrivalOption("随时到岗", texts);
            }
          } else if (write.kind === "approx" && typeof scoreApproxOption === "function") {
            scored = scoreApproxOption(write.copy || write.optionText, texts, write.searches);
          }
          return scored ? findOpenOption([scored.optionText]) : null;
        }
        function choiceOk(write, node) {
          if (!node || write.kind !== "approx") return true;
          const text = clean(node.innerText || node.textContent || "").toLowerCase();
          const tokens = (Array.isArray(write.searches) ? write.searches : []).filter((item) => /^(ios|android|前端|后端|算法|测试|运维)$/i.test(String(item || "")));
          if (!tokens.length) return true;
          return tokens.some((item) => text.includes(String(item).toLowerCase()));
        }
        function searchRows(searches) {
          const root = popupRoot();
          if (!root) return [];
          const seen = /* @__PURE__ */ new Set();
          const rows = [];
          choiceNodes().forEach((item) => {
            const row = optionRow(item.node);
            if (!row || seen.has(row) || !root.contains(row)) return;
            const text = clean(row.innerText || row.textContent || "");
            if (!text || text.length > 40) return;
            if (/^(请选择|请输入|搜索|不限|确定|取消|清空|搜索结果|请在左侧|已选)/.test(text)) return;
            seen.add(row);
            rows.push(row);
          });
          rows.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
          if (/搜索结果/.test(root.innerText || "")) return rows;
          const keys = (Array.isArray(searches) ? searches : []).map(clean).filter((item) => item.length >= 2);
          if (!keys.length || rows.length > 4) return [];
          return rows.filter((row) => {
            const text = clean(row.innerText || row.textContent || "");
            return keys.some((key) => text.indexOf(key) >= 0);
          });
        }
        function closestOption(keywords) {
          const keys = (Array.isArray(keywords) ? keywords : []).map(clean).filter((item) => item && item.length >= 2);
          let best = null;
          let bestScore = -Infinity;
          choiceNodes().forEach((item) => {
            if (/^请选择|^搜索|^不限/.test(item.text)) return;
            keys.forEach((key) => {
              if (item.text.indexOf(key) < 0) return;
              const score = key.length * 20 - item.text.length;
              if (score > bestScore) {
                best = item.node;
                bestScore = score;
              }
            });
          });
          return best;
        }
        function lookupChoice(keyword) {
          const root = popupRoot();
          const key = clean(keyword);
          if (!root || !key || key.length < 2) return null;
          let best = null;
          let bestLen = Infinity;
          Array.from(root.querySelectorAll('label, li, [class*="item"], [class*="Item"], [class*="option"]')).forEach((node) => {
            const text = clean(node.innerText || node.textContent || "");
            if (!text || text.length > 36 || text.indexOf(key) < 0) return;
            if (/^请选择|^搜索|^不限|^确定|^取消|^已选/.test(text)) return;
            const rect = node.getBoundingClientRect();
            if (rect.height < 12 || rect.height > 52 || rect.width < 20 || rect.width > 420) return;
            if (text.length < bestLen) {
              best = node;
              bestLen = text.length;
            }
          });
          return best;
        }
        function optionRow(node) {
          let cur = node;
          for (let i = 0; i < 7 && cur && cur.getBoundingClientRect; i += 1) {
            const rect = cur.getBoundingClientRect();
            const cls = String(cur.className || "");
            const role = cur.getAttribute ? cur.getAttribute("role") || "" : "";
            const inputs = cur.querySelectorAll ? cur.querySelectorAll('input[type="radio"], input[type="checkbox"]') : [];
            const looks = cur.tagName === "LI" || cur.tagName === "LABEL" || role === "option" || role === "menuitem" || role === "radio" || role === "checkbox" || /listItem|list-item|area-item|option|cascader|city|selectItem|menu-item|lookup|radio|checkbox/i.test(cls);
            const hasIcon = cur.querySelector && cur.querySelector('[class*="Checkbox"], [class*="checkbox"], [class*="Radio"]');
            if (looks && inputs.length <= 1 && rect.height >= 12 && rect.height <= 84 && rect.width >= 16 && rect.width <= 640) {
              if (inputs.length === 1 || hasIcon || cur.tagName === "LI" || cur.tagName === "LABEL" || role === "option") return cur;
            }
            cur = cur.parentElement;
          }
          return node;
        }
        async function pressNode(node) {
          if (!node || !node.dispatchEvent || !node.getBoundingClientRect) return;
          const rect = node.getBoundingClientRect();
          const x = Math.round(rect.left + Math.min(Math.max(rect.width / 2, 8), 36));
          const y = Math.round(rect.top + rect.height / 2);
          const at = document.elementFromPoint(x, y);
          const target = at && (at === node || node.contains(at)) ? at : node;
          const point = { bubbles: true, cancelable: true, view: window, button: 0, clientX: x, clientY: y };
          try {
            target.dispatchEvent(new PointerEvent("pointerdown", Object.assign({ pointerId: 1, pointerType: "mouse" }, point)));
          } catch (_) {
          }
          target.dispatchEvent(new MouseEvent("mousedown", point));
          try {
            target.dispatchEvent(new PointerEvent("pointerup", Object.assign({ pointerId: 1, pointerType: "mouse" }, point)));
          } catch (_) {
          }
          target.dispatchEvent(new MouseEvent("mouseup", point));
          target.dispatchEvent(new MouseEvent("click", point));
        }
        function pressEnter(node) {
          if (!node || !node.dispatchEvent) return;
          const point = { bubbles: true, cancelable: true, key: "Enter", code: "Enter", keyCode: 13, which: 13 };
          node.dispatchEvent(new KeyboardEvent("keydown", point));
          node.dispatchEvent(new KeyboardEvent("keyup", point));
        }
        function shownMatches(shown, picked) {
          const left = clean(shown);
          const right = clean(picked);
          if (!left || !right || /^请选择|^请输入/.test(left)) return false;
          return left === right || left.includes(right) || left.length >= 2 && right.includes(left);
        }
        function reactProps(node) {
          if (!node) return null;
          const keys = Object.keys(node);
          for (let i = 0; i < keys.length; i += 1) {
            const key = keys[i];
            if (/^__reactProps|^__reactEventHandlers/.test(key)) return node[key];
            if (/^__reactFiber|^__reactInternalInstance/.test(key)) {
              const fiber = node[key];
              return fiber && (fiber.memoizedProps || fiber.pendingProps);
            }
          }
          return null;
        }
        function fireReact(node) {
          const root = popupRoot();
          let cur = node;
          for (let i = 0; i < 8 && cur; i += 1) {
            const props = reactProps(cur);
            const fn = props && (props.onChange || props.onClick || props.onMouseDown);
            if (typeof fn === "function") {
              const input = cur.querySelector ? cur.querySelector('input[type="radio"], input[type="checkbox"]') : null;
              const target = input || cur;
              try {
                fn({
                  preventDefault() {
                  },
                  stopPropagation() {
                  },
                  persist() {
                  },
                  target,
                  currentTarget: cur,
                  button: 0,
                  type: "click",
                  nativeEvent: { target }
                });
              } catch (_) {
              }
              return true;
            }
            if (cur === root) break;
            cur = cur.parentElement;
          }
          return false;
        }
        function selectedCount() {
          const root = popupRoot();
          if (!root) return -1;
          const text = clean((root.innerText || "").slice(0, 4e3));
          const hit = text.match(/已选[^\d]{0,8}(\d+)/);
          return hit ? Number(hit[1]) : -1;
        }
        function rowSelected(row) {
          if (!row || !row.querySelector) return false;
          const input = row.querySelector('input[type="radio"], input[type="checkbox"]');
          if (input && input.checked) return true;
          if (row.getAttribute && (row.getAttribute("aria-checked") === "true" || row.getAttribute("aria-selected") === "true")) return true;
          const nodes = [row].concat(Array.from(row.querySelectorAll('[class*="checkbox"], [class*="Checkbox"], [class*="radio"], [aria-checked], [aria-selected], svg')));
          return nodes.some((node) => {
            if (node.getAttribute && (node.getAttribute("aria-checked") === "true" || node.getAttribute("aria-selected") === "true")) return true;
            const cls = String(node.getAttribute && node.getAttribute("class") || node.className || "");
            if (/CheckboxUnchecked|RadioUnchecked/.test(cls)) return false;
            return /CheckboxChecked|RadioChecked|(?:^|\s|_|-)(is-checked|is-selected|checked)(?:\s|_|-|$)/.test(cls);
          });
        }
        function nativeSetChecked(input) {
          if (!input) return;
          const desc = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "checked");
          const tracker = input._valueTracker;
          if (tracker && tracker.setValue) tracker.setValue(false);
          if (desc && desc.set) desc.set.call(input, true);
          else input.checked = true;
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
          const props = reactProps(input);
          const fn = props && (props.onChange || props.onClick);
          if (typeof fn === "function") {
            try {
              fn({
                target: input,
                currentTarget: input,
                preventDefault() {
                },
                stopPropagation() {
                },
                persist() {
                },
                type: "change",
                nativeEvent: { target: input }
              });
            } catch (_) {
            }
          }
        }
        function handlerNode(row) {
          if (!row || !row.querySelectorAll) return row;
          const icon = row.querySelector('svg[class*="Checkbox"], svg[class*="checkbox"], [class*="Checkbox"], [class*="checkbox"]');
          if (icon) return icon;
          const nodes = Array.from(row.querySelectorAll("svg, span, label, i, div, input"));
          for (let i = 0; i < nodes.length; i += 1) {
            const props = reactProps(nodes[i]);
            if (props && (typeof props.onClick === "function" || typeof props.onMouseDown === "function")) return nodes[i];
          }
          return row;
        }
        function clickControl(node) {
          if (!node || !node.dispatchEvent || !node.getBoundingClientRect) return;
          const rect = node.getBoundingClientRect();
          const point = {
            bubbles: true,
            cancelable: true,
            view: window,
            button: 0,
            clientX: rect.left + Math.max(rect.width / 2, 1),
            clientY: rect.top + Math.max(rect.height / 2, 1)
          };
          node.dispatchEvent(new MouseEvent("mousedown", point));
          node.dispatchEvent(new MouseEvent("mouseup", point));
          node.dispatchEvent(new MouseEvent("click", point));
        }
        async function selectRow(node) {
          const row = optionRow(node) || node;
          const input = row.querySelector && row.querySelector('input[type="radio"], input[type="checkbox"]');
          if (input && !input.checked) {
            input.click();
            await sleep(50);
          }
          if (input && !input.checked) nativeSetChecked(input);
          if (!rowSelected(row) && !(input && input.checked)) {
            const target = handlerNode(row) || row;
            clickControl(target);
            await sleep(60);
          }
          if (!rowSelected(row) && !(input && input.checked)) {
            fireReact(handlerNode(row) || row);
            await sleep(40);
          }
          return row;
        }
        async function expandRow(node) {
          const row = optionRow(node) || node;
          const arrow = row.querySelector && Array.from(row.querySelectorAll("i, span, svg, em")).find((item) => {
            return /arrow|expand|caret|right|icon/i.test(String(item.className || ""));
          });
          await pressNode(arrow || node);
        }
        async function confirmSelection(row) {
          const okBtn = confirmButton();
          if (!okBtn) return false;
          for (let i = 0; i < 8 && selectedCount() <= 0 && !rowSelected(row); i += 1) await sleep(60);
          const count = selectedCount();
          const ready = count > 0 || rowSelected(row);
          if (!ready) return false;
          const button = okBtn.closest ? okBtn.closest("button") || okBtn : okBtn;
          try {
            button.scrollIntoView({ block: "center" });
          } catch (_) {
          }
          clickControl(button);
          await sleep(180);
          if (popupRoot() && selectedCount() > 0) fireReact(button);
          await sleep(80);
          return true;
        }
        async function commitOption(node, confirm) {
          if (!confirm) {
            await expandRow(node);
            return optionRow(node) || node;
          }
          const row = await selectRow(node);
          await confirmSelection(row);
          return row;
        }
        async function choosePhoenix(el, write) {
          const accept = write.accept && write.accept.length ? write.accept : [write.optionText];
          const searches = [];
          (Array.isArray(write.searches) ? write.searches : []).forEach((item) => {
            const text = clean(item);
            if (text && searches.indexOf(text) < 0) searches.push(text);
          });
          if (write.search && searches.indexOf(clean(write.search)) < 0) searches.unshift(clean(write.search));
          await openSelect(el);
          const ranged = write.kind === "salary" || write.kind === "arrival";
          let hit = null;
          for (let i = 0; i < 6 && !hit; i += 1) {
            await sleep(70);
            hit = yearHit(write) || findOpenOption(accept);
            if (!hit && ranged) hit = scoredHit(write);
          }
          async function scrollScore() {
            let found = scoredHit(write);
            if (found) return found;
            const box = listScroller();
            if (!box) return null;
            box.scrollTop = 0;
            await sleep(160);
            found = scoredHit(write);
            const steps = Math.min(24, Math.max(4, Math.ceil((box.scrollHeight || 0) / 120)));
            for (let i = 0; i < steps && !found; i += 1) {
              box.scrollTop += 120;
              await sleep(160);
              found = scoredHit(write);
            }
            return found;
          }
          const guessed = write.kind === "approx" || write.kind === "city";
          if (!hit && ranged) hit = await scrollScore();
          if (!hit && !guessed && !ranged) hit = await scrollFor(accept.concat(write.kind === "years" ? [`${write.search}年`] : []));
          for (let i = 0; i < searches.length && !hit; i += 1) {
            const typed = await typePopupSearch(el, searches[i]);
            if (!typed) break;
            hit = yearHit(write) || findOpenOption(accept.concat([searches[i], `${searches[i]}年`, `${searches[i]}市`])) || scoredHit(write);
            if (!hit && guessed) hit = lookupChoice(searches[i]) || closestOption([searches[i]]);
            if (hit && !choiceOk(write, hit)) hit = null;
            if (!hit && Array.isArray(write.parents) && write.parents.length) {
              const parent = findOpenOption(write.parents) || closestOption(write.parents);
              if (parent && clean(parent.innerText || parent.textContent || "").indexOf(clean(write.search)) < 0) {
                await commitOption(parent);
                await sleep(280);
                if (write.search) await typePopupSearch(el, write.search);
                hit = findOpenOption(accept.concat([write.search, `${write.search}市`])) || closestOption([write.search, `${write.search}市`]);
                if (!hit) hit = await scrollFor(accept.concat([write.search, `${write.search}市`]));
              }
            }
          }
          if (!hit && guessed) hit = scoredHit(write) || closestOption(searches.concat(accept));
          if (hit && !choiceOk(write, hit)) hit = null;
          if (!hit && ranged) hit = await scrollScore();
          if (!hit) hit = await scrollFor(accept.concat(guessed ? searches : []));
          if (!hit) {
            const rows = searchRows(searches);
            const pickedRow = rows.find((row) => choiceOk(write, row));
            if (pickedRow) hit = pickedRow;
          }
          if (hit && write.kind === "city" && write.search && clean(hit.innerText || hit.textContent || "").indexOf(clean(write.search)) < 0) {
            await commitOption(hit);
            await sleep(240);
            if (write.search) await typePopupSearch(el, write.search);
            const deeper = findOpenOption([write.search, `${write.search}市`]) || closestOption([write.search, `${write.search}市`]) || await scrollFor([write.search, `${write.search}市`]);
            if (deeper && clean(deeper.innerText || deeper.textContent || "").indexOf(clean(write.search)) >= 0) hit = deeper;
            else hit = null;
          }
          if (!hit) {
            closePopup();
            return { ok: false, reason: `下拉里没有「${clean(write.optionText || write.copy || write.search)}」` };
          }
          const picked = clean(hit.innerText || hit.textContent || "");
          let shown = phoenixShown(el, write.label);
          if (!acceptedShown(shown, picked, write)) await commitOption(hit, true);
          shown = phoenixShown(el, write.label);
          if (!acceptedShown(shown, picked, write)) {
            const searchInput = findPopupSearch(el);
            if (searchInput) {
              pressEnter(searchInput);
              await sleep(80);
              shown = phoenixShown(el, write.label);
            }
          }
          let childText = "";
          if (!acceptedShown(shown, picked, write)) {
            await sleep(180);
            const child = findOpenOption(accept.concat(searches)) || closestOption([picked].concat(searches));
            if (child && optionRow(child) !== optionRow(hit)) {
              childText = clean(child.innerText || child.textContent || "");
              await commitOption(child, true);
              shown = phoenixShown(el, write.label);
            }
          }
          if (!acceptedShown(shown, childText || picked, write)) shown = await waitShown(el, childText || picked, write);
          let ok = acceptedShown(shown, childText || picked, write);
          if (!ok) closePopup();
          if (!ok) return { ok: false, reason: "网页没有接住" };
          return { ok, optionText: shown || picked };
        }
        function pickerYear(picker) {
          const header = picker.querySelector('[class*="header"]') || picker;
          const text = clean(header.innerText || "").slice(0, 24);
          const hit = text.match(/(\d{4})/);
          return hit ? Number(hit[1]) : 0;
        }
        function headerButtons(picker) {
          const header = picker.querySelector('[class*="header"]') || picker;
          const seen = /* @__PURE__ */ new Set();
          return Array.from(header.querySelectorAll("button, a, span, i")).filter((node) => {
            if (seen.has(node)) return false;
            const rect = node.getBoundingClientRect();
            if (rect.width < 8 || rect.width > 48 || rect.height < 8 || rect.height > 48) return false;
            const text = clean(node.innerText || node.textContent || "");
            if (/\d{4}|月/.test(text)) return false;
            if (node.querySelector && node.querySelector("button, a, span, i")) {
              const inner = node.querySelector("button, a, span, i");
              const innerRect = inner.getBoundingClientRect();
              if (innerRect.width > 8 && innerRect.width < 48) return false;
            }
            seen.add(node);
            return true;
          }).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
        }
        function namedStep(picker, dir, kind) {
          const sel = kind === "year" ? dir === "prev" ? '[class*="prev-year"], [class*="prevYear"], [class*="super-prev"], [class*="superPrev"]' : '[class*="next-year"], [class*="nextYear"], [class*="super-next"], [class*="superNext"]' : dir === "prev" ? '[class*="prev-month"], [class*="prevMonth"]' : '[class*="next-month"], [class*="nextMonth"]';
          return picker.querySelector(sel);
        }
        function yearStep(picker, dir) {
          const named = namedStep(picker, dir, "year");
          if (named) return named;
          const buttons = headerButtons(picker);
          if (buttons.length >= 4) return dir === "prev" ? buttons[0] : buttons[buttons.length - 1];
          if (!buttons.length) return null;
          return dir === "prev" ? buttons[0] : buttons[buttons.length - 1];
        }
        function monthStep(picker, dir) {
          const named = namedStep(picker, dir, "month");
          if (named) return named;
          const buttons = headerButtons(picker);
          if (buttons.length >= 4) return dir === "prev" ? buttons[1] : buttons[buttons.length - 2];
          if (buttons.length >= 2) return dir === "prev" ? buttons[0] : buttons[buttons.length - 1];
          return null;
        }
        function headerMonth(picker) {
          const header = picker.querySelector('[class*="header"]') || picker;
          const text = clean(header.innerText || "").slice(0, 32);
          const hit = text.match(/(\d{4})\s*年\s*(\d{1,2})\s*月/);
          return hit ? Number(hit[2]) : 0;
        }
        function monthCell(picker, month) {
          const wants = [`${month}月`, `${month < 10 ? `0${month}` : month}月`];
          return findIn(picker, wants);
        }
        function findIn(root, wants) {
          let best = null;
          let bestArea = Infinity;
          Array.from(root.querySelectorAll("td, span, div, a, li, button")).forEach((node) => {
            const text = clean(node.innerText || node.textContent || "");
            if (wants.indexOf(text) < 0) return;
            const rect = node.getBoundingClientRect();
            if (rect.width < 8 || rect.height < 8 || rect.height > 64) return;
            const area = rect.width * rect.height;
            if (area < bestArea) {
              best = node;
              bestArea = area;
            }
          });
          return best;
        }
        function isMonthGrid(picker) {
          let count = 0;
          for (let month = 1; month <= 12; month += 1) {
            if (monthCell(picker, month)) count += 1;
          }
          return count >= 8;
        }
        function isMuted(node) {
          const cls = String(node.className || "");
          if (/disabled|other|outside|not-current|prev-month|next-month/.test(cls)) return true;
          try {
            const style = window.getComputedStyle(node);
            const color = (style.color || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
            const bg = (style.backgroundColor || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
            const grayText = color && Number(color[1]) > 170 && Number(color[2]) > 170 && Number(color[3]) > 170;
            const painted = bg && Number(bg[4] == null ? 1 : bg[4]) > 0.4 && !(Number(bg[1]) > 245 && Number(bg[2]) > 245 && Number(bg[3]) > 245);
            if (grayText && !painted) return true;
          } catch (_) {
          }
          return false;
        }
        function dayCell(picker, day) {
          const wants = String(day);
          let best = null;
          let bestArea = Infinity;
          Array.from(picker.querySelectorAll("td, span, div, a, button")).forEach((node) => {
            const text = clean(node.innerText || node.textContent || "");
            if (text !== wants || isMuted(node)) return;
            const rect = node.getBoundingClientRect();
            if (rect.width < 8 || rect.height < 8 || rect.height > 48) return;
            const area = rect.width * rect.height;
            if (area < bestArea) {
              best = node;
              bestArea = area;
            }
          });
          return best;
        }
        function dateShown(el) {
          const box = el.closest && (el.closest(".phoenix-date-picker-wrapper") || el.closest(".phoenix-select") || el.parentElement);
          const fromBox = box ? clean(box.innerText || "") : "";
          const value = clean(el.value);
          return value || fromBox;
        }
        async function chooseDate(el, write) {
          await openSelect(el);
          let picker = null;
          for (let i = 0; i < 8 && !picker; i += 1) {
            await sleep(70);
            picker = document.querySelector(".phoenix-date-picker");
          }
          if (!picker) return { ok: false, reason: "没有打开日期" };
          const year = Number(write.year) || 0;
          const month = Number(write.month) || 0;
          const day = Number(write.day) || 1;
          for (let step = 0; step < 50 && pickerYear(picker) && pickerYear(picker) !== year; step += 1) {
            const dir = pickerYear(picker) > year ? "prev" : "next";
            const button = yearStep(picker, dir);
            if (!button) break;
            button.click();
            await sleep(40);
            picker = document.querySelector(".phoenix-date-picker") || picker;
          }
          if (pickerYear(picker) !== year) {
            const yearCell = findIn(picker, [String(year), `${year}年`]);
            if (yearCell) {
              yearCell.click();
              await sleep(80);
              picker = document.querySelector(".phoenix-date-picker") || picker;
            }
          }
          picker = document.querySelector(".phoenix-date-picker") || picker;
          if (isMonthGrid(picker)) {
            const cell = monthCell(picker, month);
            if (!cell) {
              closePopup();
              return { ok: false, reason: "没有点到月份" };
            }
            try {
              cell.click();
            } catch (_) {
            }
            await sleep(80);
          } else {
            for (let step = 0; step < 14 && headerMonth(picker) && headerMonth(picker) !== month; step += 1) {
              const current = headerMonth(picker);
              const forward = (month - current + 12) % 12;
              const backward = (current - month + 12) % 12;
              const button = monthStep(picker, forward <= backward ? "next" : "prev");
              if (!button) break;
              try {
                button.click();
              } catch (_) {
              }
              await sleep(40);
              picker = document.querySelector(".phoenix-date-picker") || picker;
            }
            const cell = dayCell(picker, day) || findIn(picker, [String(day)]);
            if (!cell) {
              closePopup();
              return { ok: false, reason: "没有点到日期" };
            }
            try {
              cell.click();
            } catch (_) {
            }
            await sleep(80);
          }
          const shown = dateShown(el);
          const monthText = String(month);
          const ok = shown.includes(String(year)) && (shown.includes(`${monthText}月`) || shown.includes(`/${monthText}`) || shown.includes(`-${monthText}`) || shown.includes(`.${monthText}`) || shown.includes(`-${monthText.padStart(2, "0")}`) || shown.includes(`/${monthText.padStart(2, "0")}`));
          if (!ok) closePopup();
          return { ok, optionText: shown };
        }
        return (async () => {
          try {
            document.body.click();
          } catch (_) {
          }
          const results = [];
          const list = Array.isArray(writes) ? writes : [];
          for (let i = 0; i < list.length; i += 1) {
            const write = list[i];
            if (!write || !write.id || write.status === "miss") continue;
            try {
              const nodes = find(write.id);
              const el = nodes[0];
              if (!el) {
                results.push({ id: write.id, ok: false });
                continue;
              }
              if (write.control === "select" && el.tagName === "SELECT") {
                if (String(el.value || "").trim() && !/^请选择/.test(clean(el.options[el.selectedIndex] && el.options[el.selectedIndex].text))) {
                  results.push({ id: write.id, ok: false });
                  continue;
                }
                const wanted = clean(write.optionText);
                const option = Array.from(el.options || []).find((item) => clean(item.text || item.label) === wanted || clean(item.value) === wanted);
                if (!option) {
                  results.push({ id: write.id, ok: false });
                  continue;
                }
                el.value = option.value;
                option.selected = true;
                el.dispatchEvent(new Event("input", { bubbles: true }));
                el.dispatchEvent(new Event("change", { bubbles: true }));
                const current = clean(el.options[el.selectedIndex] && el.options[el.selectedIndex].text);
                results.push({ id: write.id, ok: current === wanted });
                continue;
              }
              if (write.control === "date") {
                const nativeType = (el.getAttribute("type") || "").toLowerCase();
                if (/^(date|month|datetime-local)$/.test(nativeType)) {
                  if (String(el.value || "").trim()) {
                    results.push({ id: write.id, ok: false });
                    continue;
                  }
                  const month = String(write.month || 0).padStart(2, "0");
                  const day = String(write.day || 0).padStart(2, "0");
                  let value2 = "";
                  if (nativeType === "month" && write.year && write.month) value2 = `${write.year}-${month}`;
                  else if (write.year && write.month && write.day) value2 = nativeType === "datetime-local" ? `${write.year}-${month}-${day}T00:00` : `${write.year}-${month}-${day}`;
                  if (!value2) {
                    results.push({ id: write.id, ok: false, reason: "资料里没有具体日期" });
                    continue;
                  }
                  setValue(el, value2);
                  results.push({ id: write.id, ok: String(el.value || "") === value2 });
                  continue;
                }
                const picked = await chooseDate(el, write);
                results.push({ id: write.id, ok: !!(picked && picked.ok), reason: picked && picked.reason, optionText: picked && picked.optionText });
                continue;
              }
              if (write.control === "select" && (write.lazy || el.closest && el.closest(".phoenix-select"))) {
                let picked = null;
                try {
                  picked = await choosePhoenix(el, write);
                } catch (_) {
                  closePopup();
                  picked = { ok: false, reason: "下拉没有选上" };
                }
                results.push({
                  id: write.id,
                  ok: !!(picked && picked.ok),
                  reason: picked && picked.reason,
                  optionText: picked && picked.optionText
                });
                continue;
              }
              if (write.control === "radio") {
                const wanted = clean(write.optionText);
                const match = nodes.find((item) => optionLabel(item) === wanted || clean(item.value) === wanted);
                const already = nodes.some((item) => item.checked || /checked/.test(String(item.className || "")));
                if (!match || already) {
                  results.push({ id: write.id, ok: false });
                  continue;
                }
                match.click();
                await sleep(80);
                const ok = !!(match.checked || /checked/.test(String(match.className || "")) || match.getAttribute("aria-checked") === "true");
                results.push({ id: write.id, ok });
                continue;
              }
              if (String(el.value || "").trim()) {
                results.push({ id: write.id, ok: false });
                continue;
              }
              let value = String(write.value || "");
              const max = Number(el.maxLength);
              if (max > 0 && max < 1e5 && value.length > max) value = value.slice(0, max);
              setValue(el, value);
              results.push({ id: write.id, ok: String(el.value || "") === value });
            } catch (err) {
              try {
                console.error(`[net-apply] ${write && write.id}: ${err && (err.stack || err.message) || err}`);
              } catch (_) {
              }
              try {
                closePopup();
              } catch (_) {
              }
              results.push({ id: write && write.id, ok: false, reason: "没有填上" });
            }
          }
          return results;
        })();
      }
      function scrollToNetApplyField(id) {
        const safe = String(id || "").replace(/"/g, "");
        let el = null;
        function walk(root) {
          if (el || !root || !root.querySelectorAll) return;
          el = root.querySelector(`[data-gj-na="${safe}"]`);
          if (el) return;
          root.querySelectorAll("*").forEach((node) => {
            if (node.shadowRoot) walk(node.shadowRoot);
          });
        }
        walk(document);
        if (!el) return false;
        el.scrollIntoView({ block: "center", behavior: "smooth" });
        const prev = el.style.outline;
        el.style.outline = "2px solid #00bebd";
        el.style.outlineOffset = "2px";
        window.setTimeout(() => {
          el.style.outline = prev;
          el.style.outlineOffset = "";
        }, 1600);
        return true;
      }
      function collectScript() {
        return `(${collectPageFields.toString()})()`;
      }
      function embedJson(value) {
        return JSON.stringify(Array.isArray(value) ? value : []).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
      }
      function applyParts(writes) {
        const bind = (name, fn) => `var ${name} = ${typeof fn === "function" ? fn.toString() : "function(){return null;}"};`;
        const prelude = [
          bind("normText", normText),
          bind("moneyYuan", moneyYuan),
          bind("salaryYuan", salaryYuan),
          bind("salaryBand", salaryBand),
          bind("arrivalDays", arrivalDays),
          bind("scoreYearOption", scoreYearOption),
          bind("scoreSalaryOption", scoreSalaryOption),
          bind("scoreArrivalOption", scoreArrivalOption),
          bind("scoreApproxOption", scoreApproxOption)
        ].join("\n");
        return { prelude, call: `(${applyPageWrites.toString()})(${embedJson(writes)})` };
      }
      function applyScript(writes) {
        const parts = applyParts(writes);
        return `${parts.prelude}
${parts.call}`;
      }
      function readPageValues(ids) {
        const wanted = {};
        (Array.isArray(ids) ? ids : []).forEach((id) => {
          const key = String(id || "");
          if (key) wanted[key] = true;
        });
        const groups = {};
        function add(el) {
          if (!el || !el.getAttribute) return;
          const id = el.getAttribute("data-gj-na");
          if (!id || !wanted[id]) return;
          if (!groups[id]) groups[id] = [];
          groups[id].push(el);
        }
        function walk(root) {
          if (!root || !root.querySelectorAll) return;
          root.querySelectorAll("[data-gj-na]").forEach(add);
          root.querySelectorAll("*").forEach((node) => {
            if (node.shadowRoot) walk(node.shadowRoot);
          });
        }
        walk(document);
        function clean(text) {
          return String(text || "").replace(/\s+/g, " ").trim();
        }
        function labelText(el) {
          const wrap = el.closest && el.closest("label");
          if (wrap) {
            const text = clean(wrap.textContent);
            if (text) return text;
          }
          return clean(el.value);
        }
        return Object.keys(wanted).map((id) => {
          const nodes = groups[id] || [];
          if (!nodes.length) return { id, found: false, text: "", empty: true };
          const select = nodes.find((el) => String(el.tagName || "").toLowerCase() === "select");
          if (select) {
            const chosen = select.options && select.selectedIndex >= 0 ? select.options[select.selectedIndex] : null;
            const text2 = clean(chosen && (chosen.text || chosen.label));
            return { id, found: true, text: text2, empty: !text2 };
          }
          const choice = nodes.find((el) => {
            const type = String(el.type || "").toLowerCase();
            return type === "radio" || type === "checkbox";
          });
          if (choice) {
            const picked = nodes.find((el) => el.checked || el.getAttribute("aria-checked") === "true");
            const text2 = picked ? labelText(picked) : "";
            return { id, found: true, text: text2, empty: !text2 };
          }
          const input = nodes.find((el) => el && "value" in el);
          const text = input ? String(input.value || "") : "";
          return { id, found: true, text, empty: !String(text).trim() };
        });
      }
      function scrollScript(id) {
        return `(${scrollToNetApplyField.toString()})(${JSON.stringify(String(id || ""))})`;
      }
      function readScript(ids) {
        return `(${readPageValues.toString()})(${JSON.stringify(Array.isArray(ids) ? ids : [])})`;
      }
      module.exports = {
        collectPageFields,
        applyPageWrites,
        scrollToNetApplyField,
        collectScript,
        applyParts,
        applyScript,
        scrollScript,
        readScript
      };
    }
  });

  // src/panel.js
  var core = require_core();
  var pageApi = require_page();
  var STORE_KEY = "profile";
  var HOST_ID = "gj-net-apply-host";
  var PANEL_LINK = "https://getjob.help/?src=net-apply&via=panel";
  var FAIL_PDF = "无法读取这份 PDF，换一份，或改成手动填写。";
  function gmGet(key, fallback) {
    try {
      if (typeof GM_getValue === "function") return GM_getValue(key, fallback);
    } catch (_) {
    }
    return fallback;
  }
  function gmSet(key, value) {
    try {
      if (typeof GM_setValue === "function") GM_setValue(key, value);
    } catch (_) {
    }
  }
  function readSaved() {
    const raw = gmGet(STORE_KEY, null);
    if (!raw || typeof raw !== "object") return core.normalizeSources(core.emptyProfile(), null);
    const hasSources = raw.sources && typeof raw.sources === "object";
    return core.normalizeSources(raw.profile, hasSources ? raw.sources : null);
  }
  function writeSaved(profile, sources) {
    const next = core.normalizeSources(profile, sources);
    gmSet(STORE_KEY, { version: 1, profile: next.profile, sources: next.sources });
    return next;
  }
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[ch]);
  }
  function markReadback(writes, readback) {
    const byId = {};
    (Array.isArray(readback) ? readback : []).forEach((item) => {
      if (item && item.id) byId[item.id] = item;
    });
    return writes.map((write) => {
      if (write.status === "miss" || !write.control) return write;
      const back = byId[write.id];
      if (back && back.ok) {
        const picked = back.optionText || "";
        if (picked && write.optionText && picked !== write.optionText) {
          return Object.assign({}, write, {
            optionText: picked,
            status: "check",
            reason: `资料写「${write.copy || write.optionText}」，选了「${picked}」`
          });
        }
        if (write.status === "check") {
          return Object.assign({}, write, {
            optionText: picked || write.optionText,
            status: "check",
            reason: write.reason || `选了「${picked || write.optionText}」，请核对`
          });
        }
        return write;
      }
      return {
        id: write.id,
        key: write.key,
        status: "miss",
        reason: back && back.reason || "网页没有接住",
        label: write.label,
        copy: write.copy || "",
        fix: write.key || ""
      };
    });
  }
  function pdfApi() {
    const lib = globalThis.pdfjsLib;
    if (lib && typeof lib.getDocument === "function") return lib;
    return null;
  }
  async function ensurePdf() {
    if (pdfApi()) return pdfApi();
    if (typeof globalThis.__gjLoadPdfWorker === "function") {
      globalThis.__gjLoadPdfWorker();
      globalThis.__gjLoadPdfWorker = null;
    }
    if (typeof globalThis.__gjLoadPdfLib === "function") {
      globalThis.__gjLoadPdfLib();
      globalThis.__gjLoadPdfLib = null;
    }
    if (pdfApi()) return pdfApi();
    for (let i = 0; i < 20; i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 50));
      if (pdfApi()) return pdfApi();
    }
    return null;
  }
  async function readPdf(file) {
    if (!file) return { ok: false, message: FAIL_PDF };
    const name = file.name || "";
    if (!/\.pdf$/i.test(name) && file.type !== "application/pdf") {
      return { ok: false, message: "请选择 PDF" };
    }
    if (file.size > core.PDF_MAX_BYTES) {
      return { ok: false, message: core.limitMessage("read", false, true) };
    }
    const pdfjs = await ensurePdf();
    if (!pdfjs) return { ok: false, message: FAIL_PDF };
    let data;
    try {
      data = new Uint8Array(await file.arrayBuffer());
    } catch (_) {
      return { ok: false, message: FAIL_PDF };
    }
    try {
      const task = pdfjs.getDocument({
        data,
        isEvalSupported: false,
        disableFontFace: true,
        isOffscreenCanvasSupported: false,
        useWorkerFetch: false
      });
      const doc = await task.promise;
      try {
        const pages = doc.numPages || 0;
        if (pages > core.PDF_MAX_PAGES) {
          return { ok: false, message: core.limitMessage("read", true, false) };
        }
        let text = "";
        for (let i = 1; i <= pages; i += 1) {
          const pdfPage = await doc.getPage(i);
          const content = await pdfPage.getTextContent();
          text += `${(content.items || []).map((item) => item.str || "").join(" ")}
`;
          try {
            pdfPage.cleanup();
          } catch (_) {
          }
        }
        return { ok: true, text };
      } finally {
        try {
          await doc.destroy();
        } catch (_) {
        }
      }
    } catch (_) {
      return { ok: false, message: FAIL_PDF };
    }
  }
  function samePageWorld() {
    try {
      if (typeof unsafeWindow === "undefined" || unsafeWindow == null) return true;
      return unsafeWindow === window;
    } catch (_) {
      return true;
    }
  }
  function runApply(writes) {
    if (samePageWorld()) return pageApi.applyPageWrites(writes);
    const id = `gj-na-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const holder = document.createElement("textarea");
    holder.id = id;
    holder.hidden = true;
    holder.setAttribute("aria-hidden", "true");
    document.documentElement.appendChild(holder);
    const parts = pageApi.applyParts(writes);
    const program = `(async function(){
    var holder = document.getElementById(${JSON.stringify(id)});
    if (holder) holder.setAttribute('data-gj-started', '1');
    var value = [];
    try {
      ${parts.prelude}
      value = await (${parts.call});
    } catch (err) {
      value = [];
    }
    if (!holder) return;
    try { holder.value = JSON.stringify(value == null ? [] : value); }
    catch (err) { holder.value = '[]'; }
    holder.setAttribute('data-gj-done', '1');
  })();`;
    return new Promise((resolve) => {
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        clearTimeout(slowTimer);
        clearTimeout(startTimer);
        observer.disconnect();
        if (holder.isConnected) holder.remove();
        resolve(value);
      };
      const observer = new MutationObserver(() => {
        if (holder.getAttribute("data-gj-done") !== "1") return;
        let parsed = [];
        try {
          parsed = JSON.parse(holder.value || "[]");
        } catch (_) {
          parsed = [];
        }
        finish(Array.isArray(parsed) ? parsed : []);
      });
      observer.observe(holder, { attributes: true, attributeFilter: ["data-gj-done"] });
      const startTimer = setTimeout(() => {
        if (holder.getAttribute("data-gj-started") === "1") return;
        Promise.resolve(pageApi.applyPageWrites(writes)).then(finish);
      }, 800);
      const slowTimer = setTimeout(() => finish([]), 18e4);
      const script = document.createElement("script");
      script.textContent = program;
      document.documentElement.appendChild(script);
      script.remove();
    });
  }
  function boot() {
    const saved = readSaved();
    const state = {
      open: false,
      painting: false,
      busy: false,
      profile: Object.assign({}, saved.profile),
      sources: Object.assign({}, saved.sources),
      message: "",
      savedNote: false,
      panelHeight: 0,
      rows: []
    };
    let shadow = null;
    let saveTimer = null;
    function writeNow() {
      if (saveTimer) {
        clearTimeout(saveTimer);
        saveTimer = null;
      }
      const next = writeSaved(state.profile, state.sources);
      state.savedNote = true;
      const active = shadow && shadow.activeElement;
      core.FIELD_KEYS.forEach((key) => {
        state.sources[key] = next.sources[key];
        if (active && active.getAttribute && active.getAttribute("data-key") === key) return;
        state.profile[key] = next.profile[key];
      });
    }
    function scheduleSave() {
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        saveTimer = null;
        writeSaved(state.profile, state.sources);
        state.savedNote = true;
        const note = shadow && shadow.querySelector("[data-save-state]");
        if (note) note.textContent = "已自动保存在这台电脑。";
      }, 400);
    }
    function syncFromDom() {
      if (!shadow || state.painting) return;
      core.FIELD_KEYS.forEach((key) => {
        const el = shadow.querySelector(`[data-key="${key}"]`);
        if (!el) return;
        const value = el.value;
        if (value !== state.profile[key]) {
          state.profile[key] = value;
          state.sources[key] = "user";
        }
      });
    }
    function fieldControl(field) {
      const value = state.profile[field.key] || "";
      if (field.multiline) {
        return `<textarea data-key="${field.key}" rows="3">${esc(value)}</textarea>`;
      }
      if (field.options) {
        const options = ['<option value="">请选择</option>'].concat(field.options.map((item) => `<option value="${esc(item)}"${item === value ? " selected" : ""}>${esc(item)}</option>`));
        return `<select data-key="${field.key}">${options.join("")}</select>`;
      }
      const placeholder = field.key === "birthday" ? core.DEFAULT_BIRTHDAY : field.placeholder || "";
      return `<input data-key="${field.key}" type="text" value="${esc(value)}" placeholder="${esc(placeholder)}">`;
    }
    function resultsHtml() {
      if (!state.rows.length) return "";
      const groups = { filled: [], check: [], miss: [] };
      state.rows.forEach((row, index) => {
        const bucket = row.status === "filled" ? "filled" : row.status === "check" ? "check" : "miss";
        groups[bucket].push(Object.assign({ index }, row));
      });
      const rowHtml = (row) => {
        const copy = row.copy ? `<em data-act="copy" data-row="${row.index}">复制</em>` : "";
        const fix = row.fix ? `<em data-act="fix" data-fix="${esc(row.fix)}">去补</em>` : "";
        const text = row.text || "";
        return `<button type="button" class="hit" data-act="scroll" data-id="${esc(row.id)}"><b>${esc(row.label || "未命名")}</b><span title="${esc(text)}">${esc(text)}</span>${copy}${fix}</button>`;
      };
      const group = (title, list) => list.length ? `<div class="bucket"><div class="group">${title}</div>${list.map(rowHtml).join("")}</div>` : "";
      const chip = (cls, title, count) => `<span class="chip ${cls}">${title} ${count}</span>`;
      return `<div class="result-card">
      <div class="result-sum">${chip("ok", "已填", groups.filled.length)}${chip("check", "待核对", groups.check.length)}${chip("miss", "没填上", groups.miss.length)}</div>
      <div class="result-body">${group("已填", groups.filled)}${group("待核对", groups.check)}${group("没填上", groups.miss)}</div>
    </div>`;
    }
    function panelHtml() {
      const sections = core.SECTIONS.map((section) => {
        const fields = section.fields.map((field) => {
          const hint = field.key === "idNo" ? '<p class="hint">只存在这台电脑的脚本里，不上传。</p>' : "";
          return `<label class="field"><span>${esc(field.label)}</span>${fieldControl(field)}${hint}</label>`;
        }).join("");
        const note = section.note ? `<p class="note">${esc(section.note)}</p>` : "";
        return `<section><h2>${esc(section.title)}</h2>${note}${fields}</section>`;
      }).join("");
      const saveNote = state.savedNote ? "已自动保存在这台电脑。" : "修改会自动保存在这台电脑，不上传。";
      const heightStyle = state.panelHeight ? ` style="height:${state.panelHeight}px;max-height:${state.panelHeight}px"` : "";
      return `<div class="panel" role="dialog" aria-label="网申自动填写"${heightStyle}>
      <div class="resize-top" data-act="resize" title="按住向上拖，加大显示区域"></div>
      <header data-act="resize"><strong>网申自动填写</strong><button type="button" data-act="close">收起</button></header>
      <div class="body">
        <p class="lead">用上面的资料填写你正在看的这一页。脚本不代点提交。</p>
        ${sections}
        <label class="file">选择文字版 PDF<input type="file" accept="application/pdf,.pdf" data-act="pdf"></label>
        <p class="message" role="status">${esc(state.message)}</p>
        <p class="hint" data-save-state>${saveNote}</p>
        <div class="actions">
          <button type="button" data-act="clear">清空资料</button>
          <button type="button" data-act="fill">自动填写当前页面</button>
        </div>
        <div class="results">${resultsHtml()}</div>
        <p class="foot"><a href="${PANEL_LINK}" target="_blank" rel="noopener noreferrer">打开 GetJob 官网即可直接体验：${PANEL_LINK}</a></p>
      </div>
    </div>`;
    }
    function paint() {
      if (!shadow) return;
      state.painting = true;
      shadow.innerHTML = `<style>${css()}</style>` + (state.open ? panelHtml() : '<button type="button" class="launcher" data-act="open">网申填写</button>');
      state.painting = false;
      bind();
    }
    function bind() {
      function onEdit(event) {
        if (state.painting) return;
        const el = event.currentTarget;
        const key = el.getAttribute("data-key");
        if (!key || el.value === state.profile[key]) return;
        state.profile[key] = el.value;
        state.sources[key] = "user";
        scheduleSave();
      }
      shadow.querySelectorAll("button, a, input, select, textarea").forEach((el) => {
        el.addEventListener("mousedown", (event) => event.stopPropagation());
        el.addEventListener("click", (event) => event.stopPropagation());
      });
      const open = shadow.querySelector('[data-act="open"]');
      if (open) open.addEventListener("click", () => {
        state.open = true;
        paint();
      });
      const close = shadow.querySelector('[data-act="close"]');
      if (close) {
        close.addEventListener("click", () => {
          syncFromDom();
          if (saveTimer) writeNow();
          state.open = false;
          state.rows = [];
          state.message = "";
          paint();
        });
      }
      shadow.querySelectorAll("[data-key]").forEach((el) => {
        el.addEventListener("input", onEdit);
        el.addEventListener("change", onEdit);
      });
      const file = shadow.querySelector('[data-act="pdf"]');
      if (file) {
        file.addEventListener("change", () => {
          const picked = file.files && file.files[0];
          file.value = "";
          if (picked) ingest(picked);
        });
      }
      const clear = shadow.querySelector('[data-act="clear"]');
      if (clear) clear.addEventListener("click", onClear);
      const fill = shadow.querySelector('[data-act="fill"]');
      if (fill) fill.addEventListener("click", onFill);
      shadow.querySelectorAll('[data-act="resize"]').forEach((el) => {
        el.addEventListener("pointerdown", startResize);
      });
      shadow.querySelectorAll('[data-act="scroll"]').forEach((el) => {
        el.addEventListener("click", () => {
          const id = el.getAttribute("data-id");
          if (id) pageApi.scrollToNetApplyField(id);
        });
      });
      shadow.querySelectorAll('[data-act="copy"]').forEach((el) => {
        el.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const row = state.rows[Number(el.getAttribute("data-row"))];
          if (!row || !row.copy) return;
          const done = () => {
            state.message = "已复制资料原文。";
            const message = shadow.querySelector(".message");
            if (message) message.textContent = state.message;
          };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(row.copy).then(done).catch(() => {
            });
          }
        });
      });
      shadow.querySelectorAll('[data-act="fix"]').forEach((el) => {
        el.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          const field = shadow.querySelector(`[data-key="${el.getAttribute("data-fix") || ""}"]`);
          if (!field) return;
          field.scrollIntoView({ block: "center", behavior: "smooth" });
          field.focus();
        });
      });
    }
    let resizeDrag = null;
    function startResize(event) {
      if (event.button != null && event.button !== 0) return;
      if (event.target && event.target.closest && event.target.closest("button")) return;
      const panel = shadow && shadow.querySelector(".panel");
      if (!panel) return;
      resizeDrag = { startY: event.clientY, height: panel.getBoundingClientRect().height };
      event.preventDefault();
    }
    function moveResize(event) {
      if (!resizeDrag) return;
      const panel = shadow && shadow.querySelector(".panel");
      if (!panel) return;
      const max = Math.max(280, window.innerHeight - 24);
      const height = Math.round(Math.max(280, Math.min(resizeDrag.height + (resizeDrag.startY - event.clientY), max)));
      state.panelHeight = height;
      panel.style.height = `${height}px`;
      panel.style.maxHeight = `${height}px`;
    }
    function onClear() {
      if (saveTimer) {
        clearTimeout(saveTimer);
        saveTimer = null;
      }
      const empty = writeSaved(core.emptyProfile(), core.emptySources());
      state.profile = Object.assign({}, empty.profile);
      state.sources = Object.assign({}, empty.sources);
      state.savedNote = false;
      state.rows = [];
      state.message = "资料已清空。";
      paint();
    }
    async function ingest(file) {
      if (state.busy) return;
      state.busy = true;
      state.message = "正在读取 PDF";
      paint();
      const read = await readPdf(file);
      state.busy = false;
      if (!read.ok) {
        state.message = read.message || FAIL_PDF;
        paint();
        return;
      }
      if (core.meaningfulText(read.text).length < core.MIN_TEXT_CHARS) {
        state.message = "这份 PDF 去掉空白后不足 20 个字，像是扫描件或图片，没有读取。改成手动填写。";
        paint();
        return;
      }
      const extracted = core.extractProfileFromText(read.text);
      const merged = core.mergePdfProfile(state.profile, state.sources, extracted);
      state.profile = merged.profile;
      state.sources = merged.sources;
      writeNow();
      state.message = "已从 PDF 写入并自动保存。核对后点「自动填写当前页面」。";
      paint();
    }
    async function onFill() {
      if (state.busy) return;
      syncFromDom();
      writeNow();
      const saved2 = readSaved();
      if (!core.filledKeys(saved2.profile).length) {
        state.message = "上面还是空的。先写资料，或选一份 PDF，再点「自动填写当前页面」。";
        state.rows = [];
        paint();
        return;
      }
      state.busy = true;
      state.message = "正在填写…";
      paint();
      let collected = null;
      try {
        collected = pageApi.collectPageFields();
      } catch (_) {
        collected = null;
      }
      if (!collected) {
        state.busy = false;
        state.message = "这页看不出是报名表，没有填写。";
        paint();
        return;
      }
      const judged = core.classifyPage(location.href, collected.fields, !!collected.challenge);
      if (judged.challenge) {
        state.busy = false;
        state.message = "这页需要验证，没有填写。";
        state.rows = [];
        paint();
        return;
      }
      if (!judged.ok) {
        state.busy = false;
        state.message = "这页看不出是报名表，没有填写。";
        state.rows = [];
        paint();
        return;
      }
      const planned = core.planRuleFills(collected.fields, saved2.profile);
      let applied = planned.writes.slice();
      try {
        if (planned.writes.length) {
          const readback = await runApply(planned.writes);
          applied = markReadback(planned.writes, readback);
        }
      } catch (_) {
        applied = planned.writes.map((write) => Object.assign({}, write, {
          status: "miss",
          reason: "没有填上"
        }));
      }
      state.rows = core.resultRows(collected.fields, saved2.profile, applied);
      state.busy = false;
      state.message = "填完了。请自己核对，再点报名站的提交。";
      paint();
    }
    function css() {
      return `
      :host, * { box-sizing: border-box; }
      .launcher, button, input, select, textarea { font: 14px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
      .launcher {
        position: fixed; right: 16px; bottom: 16px; z-index: 2147483646;
        border: 0; border-radius: 999px; padding: 10px 14px; cursor: pointer;
        background: #143d2c; color: #fff;
      }
      .panel {
        position: fixed; right: 16px; bottom: 16px; z-index: 2147483646;
        width: min(380px, calc(100vw - 24px)); max-height: min(640px, calc(100vh - 24px));
        display: flex; flex-direction: column; overflow: hidden;
        background: #fff; color: #1c1915; border: 1px solid #d9d3c7; border-radius: 12px;
        box-shadow: 0 12px 40px rgba(28, 25, 21, 0.18);
      }
      .resize-top {
        flex: none; height: 10px; cursor: ns-resize; position: relative;
      }
      .resize-top::after {
        content: ''; position: absolute; left: 50%; top: 4px; width: 36px; height: 3px;
        margin-left: -18px; border-radius: 999px; background: #d9d3c7;
      }
      header, .body { padding: 12px 14px; }
      header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee6d8; cursor: ns-resize; user-select: none; }
      header button { cursor: pointer; }
      header button, .actions button { border: 1px solid #d9d3c7; background: #fff; border-radius: 8px; padding: 6px 10px; cursor: pointer; }
      .actions button[data-act="fill"] { background: #143d2c; color: #fff; border-color: #143d2c; }
      .body { overflow: auto; }
      h2 { margin: 14px 0 6px; font-size: 13px; }
      h3 { margin: 0 0 4px; font-size: 13px; }
      .note, .hint, .lead, .foot, .muted { color: #6d655b; font-size: 12px; }
      .hint { margin: 4px 0 0; }
      .field { display: block; margin: 8px 0; }
      .field span { display: block; margin-bottom: 4px; }
      input, select, textarea { width: 100%; border: 1px solid #d9d3c7; border-radius: 8px; padding: 6px 8px; background: #fff; color: inherit; }
      .file { display: block; margin: 12px 0; font-size: 13px; }
      .message { min-height: 1.2em; }
      .actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 12px; }
      .result-card { margin-top: 4px; }
      .result-sum { display: flex; flex-wrap: wrap; gap: 6px; padding: 2px 0 4px; }
      .chip { padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 500; line-height: 1.4; }
      .chip.ok { background: rgba(22, 163, 74, 0.1); color: #15803d; }
      .chip.check { background: #fffbeb; color: #b45309; }
      .chip.miss { background: #f1f5f9; color: #64748b; }
      .group { margin: 8px 8px 2px; font-size: 12px; font-weight: 600; color: #6d655b; }
      .hit {
        width: 100%; display: flex; align-items: baseline; gap: 10px; padding: 7px 8px;
        border: 0; border-radius: 8px; background: transparent; text-align: left; font: inherit; cursor: pointer;
      }
      .hit:hover { background: #f8fafc; }
      .hit b { flex: none; max-width: 46%; font-size: 13px; font-weight: 500; color: #1c1915; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .hit span { flex: 1; min-width: 0; font-size: 12px; color: #64748b; text-align: right; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .hit em { flex: none; font-style: normal; font-size: 12px; color: #0f766e; text-decoration: underline; }
      .foot a { color: #143d2c; word-break: break-all; }
    `;
    }
    function ensure() {
      let host = document.getElementById(HOST_ID);
      if (host && host.isConnected) return;
      host = document.createElement("div");
      host.id = HOST_ID;
      host.setAttribute("data-gj-net-apply", "1");
      document.documentElement.appendChild(host);
      shadow = host.attachShadow({ mode: "closed" });
      paint();
    }
    try {
      if (typeof GM_addStyle === "function") {
        GM_addStyle(`#${HOST_ID}{all:initial;position:fixed;right:16px;bottom:16px;z-index:2147483646;width:0;height:0;overflow:visible;}`);
      }
    } catch (_) {
    }
    window.addEventListener("pointermove", moveResize);
    window.addEventListener("pointerup", () => {
      resizeDrag = null;
    });
    window.addEventListener("pointercancel", () => {
      resizeDrag = null;
    });
    window.addEventListener("pagehide", () => {
      try {
        syncFromDom();
        if (saveTimer) writeNow();
      } catch (_) {
      }
    });
    ensure();
    try {
      const observer = new MutationObserver(() => ensure());
      observer.observe(document.documentElement, { childList: true });
    } catch (_) {
    }
    setInterval(ensure, 2e3);
  }
  if (typeof document !== "undefined" && document.documentElement) boot();
})();


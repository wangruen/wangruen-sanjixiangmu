/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：API 基础路径 + fetch 封装 + token 存取 + 统一响应拦截
 *       后端默认端口 8528，前后端同端口（Express 托管 frontend）
 */

// API 基础路径 —— 本地开发时前后端同端口，直接相对路径即可
const wre_API_BASE = '';

// 获取 / 设置 / 清除 token（localStorage）
function wre_getToken() {
  /* 功能：从 localStorage 读取登录 token，未登录返回空 */
  return localStorage.getItem('wre_token') || '';
}
function wre_setToken(tkn) {
  /* 功能：登录成功后保存 token 到 localStorage */
  localStorage.setItem('wre_token', tkn);
}
function wre_clearToken() {
  /* 功能：退出登录时清除 token */
  localStorage.removeItem('wre_token');
}

/**
 * 功能：统一 fetch 封装
 * @param {string} url - 接口相对路径（如 /api/products）
 * @param {object} options - fetch 选项（method/body/headers 等）
 * @returns {Promise<object>} 后端 { code, msg, data } 结构
 */
// 401 跳转防抖锁 —— 防止多并发 fetch 连续 401 时重复触发重定向
let wre_redirecting = false;

/**
 * 功能：统一 fetch 封装
 * @param {string} url - 接口相对路径（如 /api/products）
 * @param {object} options - fetch 选项（method/body/headers 等）
 * @returns {Promise<object>} 后端 { code, msg, data } 结构
 */
async function wre_fetch(url, options = {}) {
  const fullUrl = wre_API_BASE + url;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const token = wre_getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;

  try {
    const res = await fetch(fullUrl, { ...options, headers });
    // 后端拦截未登录 —— 统一跳登录（带防抖锁，避免多并发 401 重复跳转）
    if (res.status === 401) {
      wre_clearToken();
      if (!wre_redirecting && !location.href.includes('login.html')) {
        wre_redirecting = true;
        location.href = './login.html?redirect=' + encodeURIComponent(location.href);
      }
      throw new Error('未登录');
    }
    const json = await res.json();
    // 控制台输出（课堂约定）
    console.log('[wre_fetch]', url, options.method || 'GET', json);
    if (json.code !== 0) {
      console.error('[wre_fetch 失败]', json);
      // 业务失败（后端正常应答）—— 不走静态兜底，直接抛给页面处理
      const bizErr = new Error(json.msg || '请求失败');
      bizErr.isBusiness = true;
      throw bizErr;
    }
    return json.data;
  } catch (err) {
    // 业务失败直接上抛，不进入静态兜底
    if (err && err.isBusiness) throw err;
    console.error('[wre_fetch 网络/解析错误]', url, err);
    // 静态发布兜底 —— 后端不可达（如 GitHub Pages 纯静态托管）时改用内置种子数据模拟接口
    try {
      const data = await wre_seedFallback(options.method || 'GET', url, options.body ? JSON.parse(options.body) : null);
      console.warn('[wre_fetch] 后端不可达，已切换静态兜底数据 →', url);
      return data;
    } catch (mockErr) {
      // 兜底也判为未登录：与后端 401 行为一致（清 token + 防抖跳登录）
      if (mockErr && mockErr.code === 401) {
        wre_clearToken();
        if (!wre_redirecting && !location.href.includes('login.html')) {
          wre_redirecting = true;
          location.href = './login.html?redirect=' + encodeURIComponent(location.href);
        }
        throw new Error('未登录');
      }
      throw (mockErr && mockErr.message) ? mockErr : err;
    }
  }
}

/* 功能：静态兜底加载器 —— 首次失败时动态注入 wre_seed.js（种子数据 + 模拟路由），后续直接复用 */
let wre_seedReady = null;
function wre_seedFallback(method, url, body) {
  if (!window.wre_seedRoute) {
    if (!wre_seedReady) {
      wre_seedReady = new Promise(function (resolve, reject) {
        const s = document.createElement('script');
        s.src = './js/utils/wre_seed.js';
        s.onload = resolve;
        s.onerror = function () { reject(new Error('兜底数据文件加载失败')); };
        document.head.appendChild(s);
      });
    }
    return wre_seedReady.then(function () { return window.wre_seedRoute(method, url, body); });
  }
  return Promise.resolve(window.wre_seedRoute(method, url, body));
}

// 快捷方法
function wre_GET(url)        { return wre_fetch(url); }
function wre_POST(url, body) { return wre_fetch(url, { method: 'POST', body: JSON.stringify(body) }); }
function wre_PUT(url, body)   { return wre_fetch(url, { method: 'PUT', body: JSON.stringify(body) }); }
function wre_DEL(url)        { return wre_fetch(url, { method: 'DELETE' }); }

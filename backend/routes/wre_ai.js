/*
 * 姓名：【王如恩】 | 学号：【24002120528】 | 时间：2026-12-05 | 大模型：GLM-5.3-Flash
 * 功能：AI 导购路由 —— 读取 .env 密钥，转发到硅基流动 chat/completions；API Key 仅保存在服务端，前端不暴露
 *   POST /api/ai/chat  body: { userMessage }  或完整 { messages: [...]}
 *
 * 课程指导书必做项：
 *   - 使用大模型提供 AI 导购能力，目的：根据用户自然语言购物意图，推荐平台分类 + 商品
 *   - 实现方式：Express 后端路由代理，前端仅通过 HTTP 发送 userMessage，密钥只保存在 backend/.env
 */
const router = require('express').Router();

/* 功能：统一的 LLM 代理调用，读取 .env 配置，组装 messages，转发到硅基流动接口；失败时抛错由外层 catch */
async function wre_callLLM(wre_messages) {
  const wre_url = (process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1') + '/chat/completions';
  const wre_body = {
    model: process.env.LLM_MODEL || 'deepseek-ai/DeepSeek-V4-Flash',
    messages: wre_messages,
    stream: false,
    temperature: 0.7,
    max_tokens: 800
  };
  if (!process.env.LLM_API_KEY) throw new Error('LLM_API_KEY 未配置，请在 backend/.env 中设置');
  const wre_resp = await fetch(wre_url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + process.env.LLM_API_KEY
    },
    body: JSON.stringify(wre_body),
    signal: AbortSignal.timeout(60000)
  });
  if (!wre_resp.ok) {
    const wre_txt = await wre_resp.text();
    throw new Error('上游返回 ' + wre_resp.status + ': ' + wre_txt.slice(0, 200));
  }
  return wre_resp.json();
}

/* 功能：POST /api/ai/chat —— 电商导购场景，前端只传 userMessage，后端统一注入 system prompt */
router.post('/ai/chat', async function (req, res) {
  try {
    let wre_messages = req.body && req.body.messages;

    if (!Array.isArray(wre_messages) && typeof (req.body && req.body.userMessage) === 'string') {
      const wre_user = String(req.body.userMessage).trim();
      if (!wre_user) return res.fail('userMessage 不能为空', 400);
      wre_messages = [
        {
          role: 'system',
          content: (req.body && req.body.systemPrompt) ||
            '你是拼多多风格电商平台的智能导购助手，名叫"小拼"。你擅长根据用户的购物需求推荐合适的商品。' +
            '平台一级分类：水果及制品、柑橘橙柚、瓜果桃梨、冰淇淋/蛋糕、热带水果、蔬菜及制品、熟食半成品、品质肉禽、海鲜水产、蛋及蛋制品。' +
            '每次回答：① 推荐 2-4 个最匹配的分类；② 每个分类配 1 句简洁理由；③ 语气亲切活泼，不超过 200 字。'
        },
        { role: 'user', content: wre_user }
      ];
    }

    if (!Array.isArray(wre_messages) || wre_messages.length === 0) {
      return res.fail('messages 数组为空', 400);
    }

    console.log('[wre_ai] 请求 messages:', JSON.stringify(wre_messages).slice(0, 300));
    const wre_data = await wre_callLLM(wre_messages);
    const wre_reply = wre_data.choices[0].message.content;
    console.log('[wre_ai] 回复:', wre_reply.slice(0, 200));
    res.ok(wre_reply, 'AI 导购返回成功');
  } catch (wre_err) {
    console.error('[wre_ai 失败]', wre_err.message);
    res.fail('AI 导购调用失败：' + wre_err.message.replace(/Bearer [A-Za-z0-9_-]+/g, '***'));
  }
});

/* 功能：GET /api/ai/chat —— 仅用于快速验证后端挂载，返回服务端 AI 路由的健康状态 */
router.get('/ai/chat', function (req, res) {
  res.ok({
    ok: true,
    provider: 'SiliconFlow',
    model: process.env.LLM_MODEL || 'deepseek-ai/DeepSeek-V4-Flash',
    api_key_configured: !!process.env.LLM_API_KEY,
    note: '请用 POST 提交 { userMessage } 以获得导购回复'
  }, 'AI 导购路由 OK，请用 POST 调用');
});

module.exports = router;

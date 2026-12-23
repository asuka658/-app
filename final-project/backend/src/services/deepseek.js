// services/deepseek.js
// 封装 DeepSeek 对话调用(DeepSeek 兼容 OpenAI 接口)

const { OpenAI } = require('openai');
const config = require('../config');

const openai = new OpenAI({
    apiKey: config.deepseek.apiKey,
    baseURL: config.deepseek.baseURL,
});

/**
 * 调用 DeepSeek 聊天接口
 * @param {string} systemPrompt - 系统提示词(设定 AI 的角色)
 * @param {string} userMessage - 用户输入
 * @param {string} model - 模型名称
 * @param {number} timeout - 超时时间(毫秒)
 * @returns {string} AI 回复的文本内容
 */
async function chat(systemPrompt, userMessage, model = 'deepseek-v4-flash', timeout = 10000) {
    const completion = await Promise.race([
        openai.chat.completions.create({
            model,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userMessage },
            ],
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('DeepSeek API 请求超时')), timeout)),
    ]);

    return completion.choices[0].message.content;
}

/**
 * 调用 DeepSeek 聊天接口(多轮对话,直接传入完整 messages 数组)
 * @param {Array<{role:string, content:string}>} messages - 完整消息列表(含 system)
 * @param {string} model - 模型名称
 * @param {number} timeout - 超时时间(毫秒)
 * @returns {string} AI 回复的文本内容
 */
async function chatMessages(messages, model = 'deepseek-v4-flash', timeout = 10000) {
    const completion = await Promise.race([
        openai.chat.completions.create({
            model,
            messages,
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('DeepSeek API 请求超时')), timeout)),
    ]);

    return completion.choices[0].message.content;
}

/**
 * 调用 DeepSeek 并要求返回 JSON(自动去掉 markdown 代码块并解析)
 * @param {string} systemPrompt - 系统提示词
 * @param {string} userMessage - 用户输入
 * @param {string} model - 模型名称
 * @param {number} timeout - 超时时间(毫秒)
 * @returns {object|null} 解析成功的对象,失败返回 null
 */
async function chatJson(systemPrompt, userMessage, model = 'deepseek-chat', timeout = 30000) {
    const fullPrompt = systemPrompt + '\n\n请【只输出】一个 JSON 对象，不要输出任何多余的文字或解释。';
    const text = await chat(fullPrompt, userMessage, model, timeout);
    const cleaned = String(text)
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/```\s*$/, '');
    try {
        return JSON.parse(cleaned);
    } catch (e) {
        return null;
    }
}

module.exports = { chat, chatMessages, chatJson };

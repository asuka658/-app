// routes/plan.js
// POST /plan 教师设计教学活动 / 游戏活动方案

const express = require('express');
const auth = require('../middleware/auth');
const deepseek = require('../services/deepseek');
const Plan = require('../models/Plan');

const router = express.Router();

// DELETE /plan/:id 教师删除自己的方案
router.delete('/plan/:id', auth, auth.requireRole('teacher'), async (req, res) => {
    try {
        const plan = await Plan.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
        if (!plan) {
            return res.status(404).json({ code: 0, error: '方案不存在', details: '找不到这个方案' });
        }
        res.json({ code: 1, data: { deleted: true } });
    } catch (error) {
        console.error('删除方案失败:', error);
        res.status(500).json({ code: 0, error: '删除方案失败', details: error.message });
    }
});

// 教学活动方案 提示词(结构参考幼儿园教案规范)
const TEACHING_PROMPT = [
    '你是一位资深的幼儿园教师，擅长设计幼儿教学活动方案。请根据教师的需求，设计一份完整、规范、可直接照着上课的「教学活动方案」。',
    '',
    '方案必须按顺序包含以下部分：',
    '1. 设计意图',
    '2. 活动目标（从认知、能力、情感三个维度，各写 1 条，以幼儿为主体）',
    '3. 活动重难点',
    '4. 活动准备（物质准备 + 经验准备）',
    '5. 活动过程（开始环节 / 基本环节 / 结束环节，层层递进、以游戏为主）',
    '6. 活动延伸',
    '',
    '要求：内容贴合幼儿年龄特点、语言通俗、环节可操作。',
    '',
    '输出一个 JSON 对象，格式如下：',
    '{ "title": "活动名称(格式如:中班语言活动:春天的颜色)", "sections": [ { "title": "设计意图", "content": "..." }, ... ] }',
    'sections 按上面的顺序依次排列（设计意图 / 活动目标 / 活动重难点 / 活动准备 / 活动过程 / 活动延伸）。',
].join('\n');

// 游戏活动方案 提示词
const GAME_PROMPT = [
    '你是一位资深的幼儿园教师，擅长设计幼儿游戏活动方案。请根据教师的需求，设计一份完整、规范、可直接照着玩的「游戏活动方案」。',
    '',
    '方案必须按顺序包含以下部分：',
    '1. 游戏目标',
    '2. 游戏准备（材料准备 + 场地布置 + 经验准备）',
    '3. 游戏玩法与规则',
    '4. 游戏指导要点',
    '',
    '要求：游戏有趣、规则清晰、适合幼儿年龄特点、安全可行。',
    '',
    '输出一个 JSON 对象，格式如下：',
    '{ "title": "游戏名称(格式如:乌龟搬家乐翻天(体育游戏))", "sections": [ { "title": "游戏目标", "content": "..." }, ... ] }',
    'sections 按上面的顺序依次排列（游戏目标 / 游戏准备 / 游戏玩法与规则 / 游戏指导要点）。',
].join('\n');

router.post('/plan', auth, auth.requireRole('teacher'), async (req, res) => {
    try {
        const { type, ageGroup, field, topic, requirement } = req.body;

        if (!['teaching', 'game'].includes(type)) {
            return res.status(400).json({ code: 0, error: '无效请求参数', details: 'type 必须是 teaching 或 game' });
        }

        // 把教师填的信息拼成一段需求描述
        const parts = [];
        if (ageGroup) parts.push(`年龄班:${ageGroup}`);
        if (field) parts.push(`领域:${field}`);
        if (topic) parts.push(`主题:${topic}`);
        if (requirement) parts.push(`补充需求:${requirement}`);
        const userMessage = parts.length ? parts.join('\n') : (topic || '请自拟一个主题');

        const systemPrompt = type === 'teaching' ? TEACHING_PROMPT : GAME_PROMPT;
        const content = await deepseek.chatJson(systemPrompt, userMessage, 'deepseek-chat', 60000);

        if (!content || !content.title) {
            return res.status(500).json({ code: 0, error: '方案生成失败', details: 'AI 未返回有效内容，请重试' });
        }

        const plan = await Plan.create({
            userId: req.user.userId,
            type,
            title: content.title,
            input: userMessage,
            content,
        });

        res.json({ code: 1, data: { planId: plan._id, plan: content } });
    } catch (error) {
        console.error('方案生成失败:', error);
        res.status(500).json({ code: 0, error: '方案生成失败', details: error.message });
    }
});

module.exports = router;

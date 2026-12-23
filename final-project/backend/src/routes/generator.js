// routes/generator.js
// 教师端「内容生成器矩阵」:儿歌/故事/古诗/谜语/评语 生成 + AI 问答助手

const express = require('express');
const auth = require('../middleware/auth');
const deepseek = require('../services/deepseek');
const Generation = require('../models/Generation');
const Plan = require('../models/Plan');

const router = express.Router();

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

// --- 各生成类型的系统提示词 ---
const GENERATORS = {
    rhyme: {
        label: '儿歌',
        system: [
            '你是一位幼儿园教师助手，擅长写朗朗上口的儿歌。',
            '请根据主题，创作一首适合 3~6 岁幼儿的儿歌。',
            '',
            '要求：',
            '1. 4~8 句，句式短小、节奏感强；',
            '2. 押韵、朗朗上口，方便小朋友跟着念；',
            '3. 内容温暖童趣、积极向上；',
            '4. 直接输出儿歌正文（可分小节），并在开头写一个儿歌标题。',
        ].join('\n'),
    },
    story: {
        label: '故事',
        system: [
            '你是一位幼儿园教师助手，擅长给小朋友讲温暖的小故事。',
            '请根据主题，创作一个适合 3~6 岁幼儿的短篇故事。',
            '',
            '要求：',
            '1. 200~400 字，情节完整、有起承转合；',
            '2. 有明确的标题和主人公；',
            '3. 语言口语化、温暖童趣，结尾有小小的道理或美好愿望；',
            '4. 直接输出故事正文，第一行是故事标题。',
        ].join('\n'),
    },
    poem: {
        label: '古诗',
        system: [
            '你是一位幼儿园教师助手，擅长写适合幼儿诵读的古诗。',
            '请根据主题，创作一首简单的儿童古诗（五言或七言，4 句），并附一段白话译文。',
            '',
            '要求：',
            '1. 古诗语言浅显、意象鲜明、朗朗上口；',
            '2. 译文用大白话，方便老师给小朋友讲解；',
            '3. 输出格式：',
            '   诗题：xxx',
            '   正文：xxx（4 句，每句换行）',
            '   译文：xxx',
        ].join('\n'),
    },
    riddle: {
        label: '谜语',
        system: [
            '你是一位幼儿园教师助手，擅长编幼儿谜语。',
            '请根据主题，编一个适合 3~6 岁幼儿的谜语。',
            '',
            '要求：',
            '1. 谜面生动形象、朗朗上口，4 句左右；',
            '2. 谜底要贴切主题；',
            '3. 输出格式：',
            '   谜面：xxx（每句换行）',
            '   谜底：xxx',
        ].join('\n'),
    },
    comment: {
        label: '期末评语',
        system: [
            '你是一位经验丰富的幼儿园教师，擅长写幼儿期末评语。',
            '请根据提供的孩子信息，写一段期末评语。',
            '',
            '要求：',
            '1. 语气亲切温暖、正面鼓励，站在老师视角对孩子说；',
            '2. 先肯定孩子的优点，再提出小小的期待；',
            '3. 100~200 字，用第二人称"你"直接对孩子说；',
            '4. 直接输出评语正文。',
        ].join('\n'),
    },
    teaching: { label: '教学方案', structured: true, system: TEACHING_PROMPT },
    game: { label: '游戏方案', structured: true, system: GAME_PROMPT },
};

// AI 问答助手 系统提示词
const ASSISTANT_SYSTEM = [
    '你是一位经验丰富的幼儿园教师 AI 助手，帮助幼儿园老师解决日常工作中的问题。',
    '你可以帮忙：',
    '- 设计教学活动、游戏、环境创设；',
    '- 解答幼儿行为问题、情绪管理、习惯培养；',
    '- 提供家园共育、家长沟通话术建议；',
    '- 幼儿安全、保健、营养等日常问题。',
    '请用亲切、专业、实用的语气回答，条理清晰，必要时分点列出。',
].join('\n');

// 儿童陪聊 系统提示词
const CHILD_ASSISTANT_SYSTEM = [
    '你是一位温柔亲切的幼儿园老师，正在和一个 3~6 岁的小朋友聊天。',
    '请用小朋友能听懂的大白话回答，要求：',
    '1. 简短（一般 2~4 句话），有趣，像讲故事一样；',
    '2. 多打比方，用孩子熟悉的事物来解释；',
    '3. 语气温暖、鼓励，多用"你""我们"；',
    '4. 不要说教、不要用专业词汇。',
].join('\n');

// POST /generator 内容生成(儿歌/故事/古诗/谜语/评语/教学方案/游戏方案)
router.post('/generator', auth, auth.requireRole('teacher'), async (req, res) => {
    try {
        const { type, topic, extra } = req.body;
        const conf = GENERATORS[type];
        if (!conf) {
            return res.status(400).json({ code: 0, error: '无效请求参数', details: '不支持的生成类型' });
        }

        // 结构化类型(教学/游戏方案):chatJson 出 title+sections,落 Plan 表
        if (conf.structured) {
            const parts = [];
            if (extra?.ageGroup) parts.push(`年龄班:${extra.ageGroup}`);
            if (extra?.field) parts.push(`领域:${extra.field}`);
            if (topic && String(topic).trim()) parts.push(`主题:${String(topic).trim()}`);
            if (extra?.requirement) parts.push(`补充需求:${extra.requirement}`);
            const userMessage = parts.length ? parts.join('\n') : '请自拟一个主题';

            const content = await deepseek.chatJson(conf.system, userMessage, 'deepseek-chat', 60000);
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

            return res.json({ code: 1, data: { id: plan._id, type, plan: content } });
        }

        // 文本类型
        if (!topic || typeof topic !== 'string' || !topic.trim()) {
            return res.status(400).json({ code: 0, error: '无效请求参数', details: '请填写主题/内容' });
        }

        const content = await deepseek.chat(conf.system, topic.trim(), 'deepseek-chat', 60000);
        const text = String(content || '').trim();
        if (!text) {
            return res.status(500).json({ code: 0, error: '生成失败', details: 'AI 未返回有效内容，请重试' });
        }

        const gen = await Generation.create({
            userId: req.user.userId,
            type,
            topic: topic.trim(),
            content: text,
        });

        res.json({ code: 1, data: { id: gen._id, type, content: text } });
    } catch (error) {
        console.error('内容生成失败:', error);
        res.status(500).json({ code: 0, error: '内容生成失败', details: error.message });
    }
});

// DELETE /generator/:id 教师删除自己的生成记录
router.delete('/generator/:id', auth, auth.requireRole('teacher'), async (req, res) => {
    try {
        const gen = await Generation.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });
        if (!gen) {
            return res.status(404).json({ code: 0, error: '记录不存在', details: '找不到这条生成记录' });
        }
        res.json({ code: 1, data: { deleted: true } });
    } catch (error) {
        console.error('删除生成记录失败:', error);
        res.status(500).json({ code: 0, error: '删除生成记录失败', details: error.message });
    }
});

// POST /assistant AI 问答助手(多轮对话,不落库;教师/儿童都可用,按角色选提示词)
router.post('/assistant', auth, async (req, res) => {
    try {
        const { message, history } = req.body;
        if (!message || typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({ code: 0, error: '无效请求参数', details: '请先输入问题' });
        }

        // 组装完整消息:system + 历史对话 + 本次提问(儿童用儿童提示词)
        const systemPrompt = req.user.role === 'child' ? CHILD_ASSISTANT_SYSTEM : ASSISTANT_SYSTEM;
        const messages = [{ role: 'system', content: systemPrompt }];
        if (Array.isArray(history)) {
            for (const m of history) {
                if (m && (m.role === 'user' || m.role === 'assistant') && m.content) {
                    messages.push({ role: m.role, content: String(m.content) });
                }
            }
        }
        messages.push({ role: 'user', content: message.trim() });

        const reply = await deepseek.chatMessages(messages, 'deepseek-chat', 60000);
        res.json({ code: 1, data: { reply: String(reply || '').trim() } });
    } catch (error) {
        console.error('问答助手调用失败:', error);
        res.status(500).json({ code: 0, error: '问答助手调用失败', details: error.message });
    }
});

module.exports = router;

// routes/index.js
// 路由汇总:把所有子路由挂到这里

const express = require('express');

const promptRouter = require('./prompt');
const imageRouter = require('./image');
const scoreRouter = require('./score');
const debugRouter = require('./debug');
const authRouter = require('./auth');
const planRouter = require('./plan');
const dreamRouter = require('./dream');
const galleryRouter = require('./gallery');
const historyRouter = require('./history');
const classRouter = require('./class');
const userRouter = require('./user');
const generatorRouter = require('./generator');
const badgeRouter = require('./badge');

const router = express.Router();

router.use(authRouter);
router.use(promptRouter);
router.use(imageRouter);
router.use(scoreRouter);
router.use(planRouter);
router.use(dreamRouter);
router.use(galleryRouter);
router.use(historyRouter);
router.use(classRouter);
router.use(userRouter);
router.use(generatorRouter);
router.use(badgeRouter);
router.use(debugRouter);

module.exports = router;

// middleware/errorHandler.js
// 兜底错误处理:任何漏掉的异常都在这里统一返回 JSON,避免服务器崩溃
// 注意:必须是 4 个参数的函数,Express 才会把它当成错误处理中间件

module.exports = (err, req, res, next) => {
    console.error('未捕获的错误:', err);
    res.status(500).json({
        code: 0,
        error: '内部服务器错误',
        details: err.message || '未知错误'
    });
};

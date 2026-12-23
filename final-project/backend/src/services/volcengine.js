// services/volcengine.js
// 封装火山引擎「即梦」(Volcengine Instant Dream) 图片生成服务
// 支持文生图(t2i)和图生图(i2i)

const axios = require('axios');
const { Signer } = require('@volcengine/openapi');
const config = require('../config');

const VOLC_API_BASE_URL = config.volcengine.apiBaseUrl;
const VOLC_SERVICE_NAME = config.volcengine.serviceName;
const VOLC_REGION = config.volcengine.region;
const IMAGE_MODEL_REQ_KEY = config.volcengine.imageModelReqKey;     // 文生图

class VolcengineService {
    constructor(accessKeyId, secretKey) {
        this.accessKeyId = accessKeyId;
        this.secretKey = secretKey;
    }

    /**
     * 对火山引擎请求进行签名
     */
    _signRequest(requestData) {
        if (!this.accessKeyId || !this.secretKey) {
            throw new Error('Volcengine access keys are not configured. Cannot sign request.');
        }
        const signer = new Signer(requestData, VOLC_SERVICE_NAME);
        signer.addAuthorization({ accessKeyId: this.accessKeyId, secretKey: this.secretKey });
        return requestData;
    }

    /**
     * 提交图片生成任务
     * @param {string} prompt - 图片生成提示词
     * @param {number} width - 图片宽度
     * @param {number} height - 图片高度
     * @param {object} options - { reqKey, binaryDataBase64 }(图生图时传参考图 base64)
     * @returns {string} 任务ID
     */
    async submitImageGenerationTask(prompt, width = 1024, height = 1024, options = {}) {
        const reqKey = options.reqKey || IMAGE_MODEL_REQ_KEY;

        const body = {
            req_key: reqKey,
            prompt: prompt,
            seed: -1,
            width: width,
            height: height,
        };

        // 图生图:把参考图(base64)加进请求体
        if (options.binaryDataBase64) {
            body.binary_data_base64 = [options.binaryDataBase64];
        }

        const requestData = {
            region: VOLC_REGION,
            method: 'POST',
            params: {
                Action: 'CVSync2AsyncSubmitTask',
                Version: '2022-08-31',
            },
            headers: {
                Region: VOLC_REGION,
                Service: VOLC_SERVICE_NAME,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        };

        this._signRequest(requestData);

        try {
            const response = await axios.post(VOLC_API_BASE_URL, requestData.body, {
                headers: requestData.headers,
                params: requestData.params,
            });
            console.log('Volcengine 提交任务成功。数据:', response.data);
            if (response.data && response.data.data && response.data.data.task_id) {
                return response.data.data.task_id;
            } else {
                throw new Error('即梦服务返回的任务ID为空或格式不正确。');
            }
        } catch (error) {
            console.error('Volcengine 提交任务失败:', error.response?.status, error.response?.data || error.message);
            throw new Error(`提交即梦图片生成任务失败: ${error.response?.data?.message || error.message}`);
        }
    }

    /**
     * 查询即梦服务任务结果
     */
    async getTaskResult(taskId, reqKey = IMAGE_MODEL_REQ_KEY) {
        const requestData = {
            region: VOLC_REGION,
            method: 'POST',
            params: {
                Action: 'CVSync2AsyncGetResult',
                Version: '2022-08-31',
            },
            headers: {
                Region: VOLC_REGION,
                Service: VOLC_SERVICE_NAME,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                req_key: reqKey,
                task_id: taskId,
                return_url: true,             // 请求返回图片 URL
                return_binary_data: true,     // 请求返回图片 Base64 数据
            }),
        };

        this._signRequest(requestData);

        try {
            const response = await axios.post(VOLC_API_BASE_URL, requestData.body, {
                headers: requestData.headers,
                params: requestData.params,
            });
            return response.data.data;
        } catch (error) {
            console.error('Volcengine 查询任务结果失败:', error.response?.status, error.response?.data || error.message);
            throw new Error(`查询即梦任务结果失败: ${error.response?.data?.message || error.message}`);
        }
    }

    /**
     * 等待单个任务完成,返回结果数据(含 base64 或 url)
     */
    async waitForTask(taskId, reqKey, maxAttempts = 30, interval = 2000) {
        for (let i = 0; i < maxAttempts; i++) {
            if (i > 0) {
                await new Promise((resolve) => setTimeout(resolve, interval));
            }
            const result = await this.getTaskResult(taskId, reqKey);
            const status = result.status?.toLowerCase();
            if (status === 'done') {
                return result;
            }
            if (status === 'failed') {
                throw new Error(result.message || '即梦任务失败');
            }
        }
        throw new Error('图像生成任务超时');
    }

    /**
     * 批量生成图片(组图)
     * @param {string} prompt - 提示词
     * @param {number} count - 生成数量(1~4)
     * @param {object} options - 透传给 submitImageGenerationTask
     * @returns {Array<{base64:string, url:string}>} 图片结果数组
     */
    async generateImages(prompt, count = 1, options = {}) {
        const reqKey = options.reqKey || IMAGE_MODEL_REQ_KEY;
        // 即梦 4.0 对同一账号有并发限制(只能同时跑 1 个任务),同时提交多张会触发
        // 429 "Request Has Reached API Concurrent Limit"。所以「组图」改为串行:一张生成完再生成下一张。
        const results = [];
        for (let i = 0; i < count; i++) {
            const taskId = await this.submitImageGenerationTask(prompt, 1024, 1024, options);
            const result = await this.waitForTask(taskId, reqKey);
            results.push(result);
        }
        return results.map((r) => ({
            base64: r.binary_data_base64 || '',
            url: r.url || '',
        }));
    }
}

// 导出单例(整个应用共用一个实例)
module.exports = new VolcengineService(config.volcengine.accessKeyId, config.volcengine.secretAccessKey);

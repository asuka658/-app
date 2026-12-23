// utils/saveImage.js
// 图片保存:按平台自动分流
// - 浏览器(H5):用 <a download> 把网络图片下载到本地
// - App / 小程序:先下载到临时文件,再存进手机相册(saveImageToPhotosAlbum)

import { fullUrl } from '../api/request.js';

/**
 * 把后端返回的图片保存下来
 * @param {string} imageUrl - 后端返回的相对路径,如 /uploads/xxx.jpg
 * @returns {Promise<void>}
 */
export function saveImage(imageUrl) {
    return new Promise((resolve, reject) => {
        const url = fullUrl(imageUrl);

        // #ifdef H5
        // 浏览器端:用 <a download> 触发下载
        if (typeof document === 'undefined') {
            reject(new Error('当前环境不支持下载'));
            return;
        }
        uni.downloadFile({
            url,
            success: (res) => {
                if (res.statusCode && res.statusCode !== 200) {
                    reject(new Error('下载图片失败'));
                    return;
                }
                // 从 /uploads/xxx.jpg 里取出文件名作为下载文件名
                const filename = (imageUrl || '').split('/').pop() || '图片.jpg';
                const a = document.createElement('a');
                a.href = res.tempFilePath;
                a.download = filename;
                a.rel = 'noopener';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                resolve();
            },
            fail: (err) => reject(err),
        });
        // #endif

        // #ifndef H5
        // App / 小程序:先下载到临时文件,再存进手机相册
        uni.downloadFile({
            url,
            success: (res) => {
                if (res.statusCode && res.statusCode !== 200) {
                    reject(new Error('下载图片失败'));
                    return;
                }
                uni.saveImageToPhotosAlbum({
                    filePath: res.tempFilePath,
                    success: () => resolve(),
                    fail: (err) => reject(err),
                });
            },
            fail: (err) => reject(err),
        });
        // #endif
    });
}

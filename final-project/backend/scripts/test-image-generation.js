// 测试图片生成功能
const axios = require('axios');

async function testImageGeneration() {
  try {
    console.log('测试图片生成功能...');
    
    // 测试数据
    const testData = {
      prompt: '一只可爱的小猫在花园里玩耍'
    };

    const response = await axios.post('http://localhost:3000/generate-image', testData, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 60000
    });

    console.log('测试结果:', response.data);
    
    if (response.data.code === 1) {
      console.log('✅ 图片生成功能正常');
      console.log('生成的图片URL:', response.data.data.image_url);
    } else {
      console.log('❌ 图片生成失败:', response.data);
    }
  } catch (error) {
    console.error('❌ 测试失败:', error.response ? error.response.data : error.message);
  }
}

// 如果直接运行此文件，则执行测试
if (require.main === module) {
  testImageGeneration();
}

module.exports = testImageGeneration;

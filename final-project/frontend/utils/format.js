// utils/format.js
// 时间格式化:把后端返回的 UTC ISO 字符串转成本地时间(否则会差 8 小时)

function toDate(iso) {
    const d = new Date(iso)
    return isNaN(d.getTime()) ? null : d
}

function pad(n) {
    return String(n).padStart(2, '0')
}

// 只显示日期: 2026-10-08
export function formatDate(iso) {
    const d = toDate(iso)
    if (!d) return ''
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// 显示日期+时间: 2026-10-08 14:30
export function formatDateTime(iso) {
    const d = toDate(iso)
    if (!d) return ''
    return `${formatDate(iso)} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

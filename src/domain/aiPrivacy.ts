export const aiFileByteLimit = 1024 * 1024
export const promptSourceLimit = 12_000

const privatePatterns = [
  /(?:^|[\s"'])(?:file:\/\/|\/Users\/|\/home\/|[a-z]:\\Users\\|(?:\.\.\/)*(?:tango|private-data)\/)/iu,
  /[\p{L}\d._%+-]+@[\p{L}\d.-]+\.[\p{L}]{2,}/u,
  /(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|\bAKIA[A-Z0-9]{16}\b|\b(?:sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{16,}))/u,
  /(?:password|passwd|api[ _-]?key|access[ _-]?token|mật khẩu|パスワード)\s*[:=]\s*\S+/iu,
  /(?:\+\d{1,3}[- .])?\b0\d{1,4}[- .]\d{2,4}[- .]\d{3,4}\b/u,
]

export function hasPrivateText(value: unknown): boolean {
  const pending = [value]
  while (pending.length) {
    const next = pending.pop()
    if (typeof next === 'string' && privatePatterns.some((pattern) => pattern.test(next.normalize('NFKC')))) return true
    if (next && typeof next === 'object') {
      for (const child of Object.values(next)) pending.push(child)
    }
  }
  return false
}

export function assertShareable(value: unknown) {
  if (hasPrivateText(value)) throw new Error('Phát hiện dấu hiệu thông tin liên hệ, bí mật truy cập hoặc đường dẫn riêng tư. Hãy xóa chúng trước khi tiếp tục.')
}

export function assertAiSize(text: string) {
  if (new TextEncoder().encode(text).byteLength > aiFileByteLimit) throw new Error('Tệp hoặc nội dung JSON vượt quá 1 MiB.')
}

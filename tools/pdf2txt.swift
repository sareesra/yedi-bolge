// PDF'in her sayfasının metnini "=== SAYFA n ===" başlıklarıyla yazar. macOS PDFKit kullanır.
import PDFKit
let args = CommandLine.arguments
guard args.count == 3, let doc = PDFDocument(url: URL(fileURLWithPath: args[1])) else {
  FileHandle.standardError.write("kullanım: pdf2txt girdi.pdf cikti.txt\n".data(using: .utf8)!); exit(1)
}
var out = ""
var empty = 0
for i in 0..<doc.pageCount {
  let t = doc.page(at: i)?.string ?? ""
  if t.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty { empty += 1 }
  out += "\n=== SAYFA \(i + 1) ===\n" + t + "\n"
}
try! out.write(toFile: args[2], atomically: true, encoding: .utf8)
print("sayfa: \(doc.pageCount), boş sayfa: \(empty), karakter: \(out.count)")

import Foundation
import Vision

guard CommandLine.arguments.count == 2 else {
    fputs("Usage: vision_ocr.swift <image-path>\n", stderr)
    exit(2)
}

let imageURL = URL(fileURLWithPath: CommandLine.arguments[1])
let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
request.usesLanguageCorrection = true
request.recognitionLanguages = ["en-US"]

do {
    let handler = VNImageRequestHandler(url: imageURL)
    try handler.perform([request])
    let lines = (request.results ?? []).compactMap { observation in
        observation.topCandidates(1).first?.string
    }
    let data = try JSONSerialization.data(withJSONObject: ["text": lines.joined(separator: "\n")])
    print(String(data: data, encoding: .utf8) ?? "{\"text\":\"\"}")
} catch {
    fputs("Vision OCR failed: \(error.localizedDescription)\n", stderr)
    exit(1)
}

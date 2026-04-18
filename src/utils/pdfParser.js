import * as pdfjs from 'pdfjs-dist'

// Set worker path
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

export async function extractTextFromPDF(url) {
  try {
    const loadingTask = pdfjs.getDocument(url)
    const pdf = await loadingTask.promise
    let fullText = ''
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items.map(item => item.str).join(' ')
      fullText += `--- Page ${i} ---\n${pageText}\n\n`
    }
    
    return fullText
  } catch (error) {
    console.error('Error parsing PDF:', error)
    throw error
  }
}

export function searchInExtractedText(text, query) {
  if (!query) return []
  const lines = text.split('\n')
  return lines.filter(line => line.toLowerCase().includes(query.toLowerCase()))
}

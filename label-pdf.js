// A4 PDF engine. Coordinates are in PDF points, measured from the top.
function createLabelPDF(jpeg, imageWidth, imageHeight, positions)
{
    const encoder = new TextEncoder();
    const chunks = [];
    const offsets = [0];
    let length = 0;
    function append(value)
    {
        const bytes = typeof value === 'string' ? encoder.encode(value) : value;
        chunks.push(bytes); length += bytes.length;
    }
    function object(id, body, stream)
    {
        offsets[id] = length;
        append(id + ' 0 obj\n' + body);
        if (stream) { append('\nstream\n'); append(stream); append('\nendstream'); }
        append('\nendobj\n');
    }
    const pages = new Map();
    for (const position of positions)
    {
        const page = Math.floor(position / 16);
        if (!pages.has(page)) pages.set(page, []);
        pages.get(page).push(position % 16);
    }
    const pageWidth = 210 * 72 / 25.4, pageHeight = 297 * 72 / 25.4;
    append('%PDF-1.4\n');
    object(1, '<< /Type /Catalog /Pages 2 0 R >>');
    object(2, '<< /Type /Pages /Count ' + pages.size + ' /Kids [' + Array.from(pages.keys(), (_, i) => (4+i*2)+' 0 R').join(' ') + '] >>');
    object(3, '<< /Type /XObject /Subtype /Image /Width '+imageWidth+' /Height '+imageHeight+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>', jpeg);
    let i = 0;
    for (const slots of pages.values())
    {
        const pageId = 4 + i++ * 2;
        let content = '';
        for (const slot of slots)
        {
            const row = Math.floor(slot / 2), col = slot % 2;
            const x = 9 + col * (row === 0 ? 288.4 : 281.5);
            const y = pageHeight - (33 + row * 96 + 93);
            content += `q 277 0 0 93 ${x.toFixed(3)} ${y.toFixed(3)} cm /Label Do Q\n`;
        }
        object(pageId, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Label 3 0 R >> >> /Contents ${pageId+1} 0 R >>`);
        const bytes = encoder.encode(content);
        object(pageId+1, '<< /Length '+bytes.length+' >>', bytes);
    }
    const xref = length;
    append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    for (let j=1;j<offsets.length;j++) append(String(offsets[j]).padStart(10,'0')+' 00000 n \n');
    append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(chunks, {type:'application/pdf'});
}

/** Reads CSV text, including quoted commas, quotes and line breaks. `line` is where each row starts in the file. */
export const parseCSV = (text: string): { cells: string[]; line: number }[] => {
  const rows: { cells: string[]; line: number }[] = []
  let cells: string[] = []
  let cell = ''
  let quoted = false
  let line = 1
  let start = 1
  const endRow = () => {
    cells.push(cell)
    if (cells.some((c) => c.trim())) rows.push({ cells, line: start })
    cells = []
    cell = ''
  }
  const source = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  for (let i = 0; i < source.length; i++) {
    const char = source[i]
    if (char === '\n') line++
    if (quoted) {
      if (char !== '"') cell += char
      else if (source[i + 1] === '"') {
        cell += '"'
        i++
      } else quoted = false
    } else if (char === '"' && !cell.trim()) {
      cell = ''
      quoted = true
    } else if (char === ',') {
      cells.push(cell)
      cell = ''
    } else if (char === '\n') {
      endRow()
      start = line
    } else cell += char
  }
  if (quoted) throw new Error(`A quote opened in the row on line ${start} is never closed.`)
  endRow()
  return rows
}

/** The mark at the start makes Excel read it as UTF-8. The apostrophe stops a spreadsheet running a cell as a formula. */
export const toCSV = (rows: string[][]) =>
  '\uFEFF' + rows.map((row) => row.map((c) => `"${c.replace(/^(?=[=+\-@\t\r])/, "'").replace(/"/g, '""')}"`).join(',')).join('\r\n') + '\r\n'

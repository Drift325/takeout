// excel.js
import { utils, writeFile } from 'xlsx'

/**
 * 导出excel的公共方法
 * @param data Array<Array<string>> 导出的数据，二维数组，如：[ [一行数据], [一行数据] ]
 * @param header Array<string> 表头，如：['ID', '姓名', '年龄']
 * @param fileName string 文件名，不用后缀，如：'用户列表'
 * @param type 文件类型，如：xlsx
 */
export const excelExport = (data, header, fileName = '默认表格', type = 'xlsx') => {
  const rows = [...data] // 拷贝一份传入的数据
  rows.unshift(header) // 添加表头数据
  const workbook = {
    SheetNames: [fileName], // 工作表表名
    Sheets: {
      // 工作表表名: 工作表数据
      [fileName]: utils.aoa_to_sheet(rows)
    }
  }
  // 导出文件方法（工作表，文件名，文件格式）
  writeFile(workbook, `${fileName}.${type}`, { bookType: type })
}
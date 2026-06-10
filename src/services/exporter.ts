import { ExpenseRecord, CategoryRecord } from '../storage/db';
import { showToast } from '../components/toastBus';
import { DEFAULT_CURRENCY, formatCurrency } from '../utils/currency';
import Share from 'react-native-share';
import { Dirs, FileSystem } from 'react-native-file-access';
import { Platform } from 'react-native';
import { generatePDF } from 'react-native-html-to-pdf';

const escapeHtml = (value?: string | null) => {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

const getShareUri = (filePath: string) => {
  if (!filePath) {
    throw new Error('Export file path is empty.');
  }

  if (/^(content|file|data):/.test(filePath)) {
    return filePath;
  }

  return Platform.OS === 'android' ? `file://${filePath}` : filePath;
};

const getSingleFileShareOptions = (
  title: string,
  filePath: string,
  type: string,
  fileName: string
) => {
  const shareUri = getShareUri(filePath);

  return {
    title,
    url: shareUri,
    ...(Platform.OS === 'ios' ? { urls: [shareUri], filenames: [fileName] } : {}),
    type,
    filename: fileName,
    failOnCancel: false,
  };
};

const buildReportHtml = (expenses: ExpenseRecord[], categories: CategoryRecord[]) => {
  const categoryMap = new Map(categories.map(c => [c.id, c.name]));

  let rowsHtml = '';
  let totalAmount = 0;

  expenses.forEach((e) => {
    totalAmount += e.amount;
    rowsHtml += `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB;">${e.date.split('T')[0]}</td>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB;">${escapeHtml(e.description)}</td>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB;">${escapeHtml(categoryMap.get(e.category_id) || e.category_id)}</td>
        <td style="padding: 10px; border-bottom: 1px solid #E5E7EB; text-align: right; font-weight: bold;">
          ${escapeHtml(e.currency)} ${e.amount.toFixed(2)}
        </td>
      </tr>
    `;
  });

  return `<!DOCTYPE html>
    <html xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns:m="http://schemas.microsoft.com/office/2004/12/omml" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <title>ApexExpense Report</title>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
            <w:SaveOptions>
              <w:SaveAsHTML>
                <w:Encoding>UTF-8</w:Encoding>
              </w:SaveAsHTML>
            </w:SaveOptions>
          </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #111827; padding: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .logo { font-size: 24px; font-weight: bold; color: #2563EB; }
          .title { font-size: 18px; color: #4B5563; margin-top: 5px; }
          .table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          .th { background-color: #F3F4F6; padding: 12px 10px; text-align: left; font-weight: 600; border-bottom: 2px solid #E5E7EB; }
          .total { margin-top: 30px; text-align: right; font-size: 20px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">ApexExpense</div>
          <div class="title">Expense Ledger Report</div>
          <div style="margin-top: 10px; font-size: 14px; color: #6B7280;">Generated on ${new Date().toLocaleDateString()}</div>
        </div>
        <table class="table">
          <thead>
            <tr>
              <th class="th">Date</th>
              <th class="th">Description</th>
              <th class="th">Category</th>
              <th class="th" style="text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
        <div class="total">Total: ${formatCurrency(totalAmount, expenses[0]?.currency || DEFAULT_CURRENCY)}</div>
      </body>
    </html>
  `;
};

export const exporter = {
  exportToCSV: async (expenses: ExpenseRecord[], categories: CategoryRecord[]): Promise<boolean> => {
    try {
      if (expenses.length === 0) {
        showToast({
          type: 'info',
          title: 'Nothing to export',
          message: 'No expenses available to export.',
        });
        return false;
      }

      const categoryMap = new Map(categories.map(c => [c.id, c.name]));
      
      const headers = ['Date', 'Amount', 'Currency', 'Category', 'Description', 'Notes', 'Recurring', 'Tags'];
      
      const rows = expenses.map((e) => [
        e.date.split('T')[0],
        e.amount.toFixed(2),
        e.currency,
        categoryMap.get(e.category_id) || e.category_id,
        `"${(e.description || '').replace(/"/g, '""')}"`,
        `"${(e.notes || '').replace(/"/g, '""')}"`,
        e.is_recurring ? 'TRUE' : 'FALSE',
        `"${(e.tags || '').replace(/"/g, '""')}"`,
      ]);

      const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
      const fileName = `ApexExpense_${new Date().toISOString().split('T')[0]}.csv`;
      const filePath = `${Dirs.CacheDir}/${fileName}`;
      
      console.log('[Exporter] Writing CSV to:', filePath);
      await FileSystem.writeFile(filePath, csvContent, 'utf8');
      console.log('[Exporter] CSV written successfully');
      
      showToast({
        type: 'success',
        title: 'CSV Export Complete',
        message: `Saved to: ${filePath}`,
      });
      
      // Share the file
      const shareOptions = getSingleFileShareOptions(
        'ApexExpense CSV',
        filePath,
        'text/csv',
        fileName
      );
      
      console.log('[Exporter] Sharing CSV with options:', shareOptions);
      await Share.open(shareOptions);
      
      return true;
    } catch (error: any) {
      // Ignore user canceling the share dialog
      if (error?.message?.includes('User did not share') || error?.code === 'E_CANCELLED') {
        console.log('[Exporter] User canceled share');
        return true;
      }
      
      console.error('[Exporter] Failed to export CSV:', error);
      showToast({
        type: 'error',
        title: 'Export Failed',
        message: error?.message || 'Failed to export CSV file.',
      });
      return false;
    }
  },

  exportToPDF: async (expenses: ExpenseRecord[], categories: CategoryRecord[]): Promise<boolean> => {
    try {
      if (expenses.length === 0) {
        showToast({
          type: 'info',
          title: 'Nothing to export',
          message: 'No expenses available to export.',
        });
        return false;
      }

      const fileName = `ApexExpense_${new Date().toISOString().split('T')[0]}`;
      const pdf = await generatePDF({
        html: buildReportHtml(expenses, categories),
        fileName,
        ...(Platform.OS === 'ios' ? { directory: 'Documents' } : {}),
      });

      const filePath = pdf.filePath;
      console.log('[Exporter] PDF generated:', pdf);
      if (!filePath) {
        throw new Error('PDF generator did not return a file path.');
      }

      showToast({
        type: 'success',
        title: 'PDF Report Complete',
        message: `Saved to: ${filePath}`,
      });

      const shareUri = getShareUri(filePath);
      console.log('[Exporter] Sharing PDF from URI:', shareUri);
      await Share.open(getSingleFileShareOptions(
        'ApexExpense PDF Report',
        filePath,
        'application/pdf',
        `${fileName}.pdf`
      ));

      return true;
    } catch (error: any) {
      if (error?.message?.includes('User did not share') || error?.code === 'E_CANCELLED') {
        console.log('[Exporter] User canceled share');
        return true;
      }

      console.error('[Exporter] Failed to export PDF file:', error);
      showToast({
        type: 'error',
        title: 'Export Failed',
        message: error?.message || 'Failed to export PDF report.',
      });
      return false;
    }
  },

  exportToWord: async (expenses: ExpenseRecord[], categories: CategoryRecord[]): Promise<boolean> => {
    try {
      if (expenses.length === 0) {
        showToast({
          type: 'info',
          title: 'Nothing to export',
          message: 'No expenses available to export.',
        });
        return false;
      }

      const fileName = `ApexExpense_${new Date().toISOString().split('T')[0]}.doc`;
      const filePath = `${Dirs.CacheDir}/${fileName}`;
      console.log('[Exporter] Writing Word file to:', filePath);
      
      await FileSystem.writeFile(filePath, buildReportHtml(expenses, categories), 'utf8');
      console.log('[Exporter] Word file written successfully');
      
      showToast({
        type: 'success',
        title: 'Word Report Complete',
        message: `Saved to: ${filePath}`,
      });
      
      // Share the file
      const shareOptions = getSingleFileShareOptions(
        'ApexExpense Report',
        filePath,
        'application/msword',
        fileName
      );
      
      console.log('[Exporter] Sharing Word file with options:', shareOptions);
      await Share.open(shareOptions);
      
      return true;
    } catch (error: any) {
      // Ignore user canceling the share dialog
      if (error?.message?.includes('User did not share') || error?.code === 'E_CANCELLED') {
        console.log('[Exporter] User canceled share');
        return true;
      }
      
      console.error('[Exporter] Failed to export Word file:', error);
      showToast({
        type: 'error',
        title: 'Export Failed',
        message: error?.message || 'Failed to export report file.',
      });
      return false;
    }
  },
};

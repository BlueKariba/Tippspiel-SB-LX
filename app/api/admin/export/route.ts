import { NextResponse } from 'next/server';
import ExcelJS from 'exceljs';
import { ensureDatabase, prisma } from '../../../lib/db';
import { isAdminAuthenticated } from '../../../lib/adminAuth';

export const runtime = 'nodejs';

export async function POST() {
  if (!isAdminAuthenticated()) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  await ensureDatabase();
  const submissions = await prisma.submission.findMany({ orderBy: { createdAt: 'asc' } });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Tobis Superbowl Tippspiel');

  sheet.columns = [
    { header: 'Timestamp', key: 'timestamp', width: 22 },
    { header: 'Name', key: 'name', width: 22 },
    { header: 'Sieger', key: 'winner', width: 22 },
    { header: 'Over/Under', key: 'ou', width: 14 },
    { header: 'MVP', key: 'mvp', width: 28 },
    { header: 'Most Receiving Yards', key: 'rec', width: 28 },
    { header: 'Most Rushing Yards', key: 'rush', width: 26 },
    { header: 'Bad Bunny beleidigt?', key: 'badbunny', width: 18 },
    { header: 'Warum ich die Patriots liebe', key: 'reason', width: 32 }
  ];

  sheet.getRow(1).font = { bold: true };
  sheet.autoFilter = {
    from: 'A1',
    to: 'I1'
  };

  submissions.forEach((submission) => {
    sheet.addRow({
      timestamp: submission.createdAt.toISOString(),
      name: submission.displayName,
      winner: submission.winnerPick,
      ou: submission.ouPick,
      mvp: submission.mvpPick,
      rec: submission.receivingYardsPick,
      rush: submission.rushingYardsPick,
      badbunny: submission.badBunnyPick,
      reason: submission.patriotsLoveReasonPick
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const body = Buffer.from(buffer);

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="tobis-superbowl-tippspiel.xlsx"'
    }
  });
}

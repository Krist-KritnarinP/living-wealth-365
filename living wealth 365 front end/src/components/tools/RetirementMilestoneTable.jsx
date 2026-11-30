import { formatBaht } from '../../utils/retirementBudgetCalculator';

export default function RetirementMilestoneTable({ timeline, retirementAge }) {
  const rows = timeline.filter(
    (p, idx) =>
      idx === 0 ||
      idx === timeline.length - 1 ||
      p.age === retirementAge ||
      p.age % 5 === 0
  );

  return (
    <div className="overflow-x-auto rounded-2xl border border-base-300/70">
      <table className="table table-sm w-full text-xs sm:text-sm">
        <thead className="bg-base-200/70 text-primary">
          <tr>
            <th>อายุ</th>
            <th>ช่วงชีวิต</th>
            <th className="text-right">รายจ่ายต่อปี (ปรับเงินเฟ้อ)</th>
            <th className="text-right">รายได้ต่อปี</th>
            <th className="text-right">เงินสะสมคาดการณ์</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((row) => (
            <tr key={row.age} className={row.age === retirementAge ? 'bg-secondary/10 font-bold' : ''}>
              <td className="font-bold">{row.age} ปี</td>
              <td>
                {row.age < retirementAge
                  ? 'ช่วงสะสม'
                  : row.age === retirementAge
                  ? 'เริ่มเกษียณ'
                  : 'หลังเกษียณ'}
              </td>
              <td className="text-right">{formatBaht(row.annualExpense)}</td>
              <td className="text-right text-success">{formatBaht(row.annualIncome)}</td>
              <td className={`text-right font-bold ${row.balance < 0 ? 'text-error' : 'text-primary'}`}>
                {formatBaht(row.balance)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

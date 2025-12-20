import { Card } from "@/components/ui/card"

interface BillItem {
  description: string
  price: number
}

interface BillData {
  items: BillItem[]
  subtotal: number
  tax: number
  total: number
  store?: string
  error?: string
}

interface BillTableProps {
  data: BillData
}

export default function BillTable({ data }: BillTableProps) {
  if (data.error) {
    return (
      <Card className="p-4 bg-amber-50 border border-amber-200">
        <p className="text-amber-800">{data.error}</p>
      </Card>
    )
  }

  return (
    <Card className="overflow-hidden border border-slate-200">
      {data.store && (
        <div className="bg-slate-100 px-6 py-3 border-b border-slate-200">
          <p className="text-sm font-semibold text-slate-900">{data.store}</p>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-6 py-3 text-left font-semibold text-slate-900">Item</th>
              <th className="px-6 py-3 text-right font-semibold text-slate-900">Price</th>
            </tr>
          </thead>
          <tbody>
            {data.items && data.items.length > 0 ? (
              data.items.map((item, idx) => (
                <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-6 py-3 text-slate-700">{item.description}</td>
                  <td className="px-6 py-3 text-right text-slate-700 font-medium">
                    ${typeof item.price === "number" ? item.price.toFixed(2) : "0.00"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2} className="px-6 py-4 text-center text-slate-500">
                  No items found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Total section */}
      <div className="bg-slate-50 border-t border-slate-200">
        {typeof data.subtotal === "number" && data.subtotal > 0 && (
          <div className="px-6 py-2 flex justify-between text-sm">
            <span className="text-slate-700">Subtotal:</span>
            <span className="text-slate-700 font-medium">${data.subtotal.toFixed(2)}</span>
          </div>
        )}
        {typeof data.tax === "number" && data.tax > 0 && (
          <div className="px-6 py-2 flex justify-between text-sm border-t border-slate-100">
            <span className="text-slate-700">Tax:</span>
            <span className="text-slate-700 font-medium">${data.tax.toFixed(2)}</span>
          </div>
        )}
        {typeof data.total === "number" && (
          <div className="px-6 py-3 flex justify-between text-base font-semibold border-t border-slate-200 bg-white">
            <span className="text-slate-900">Total:</span>
            <span className="text-blue-600">${data.total.toFixed(2)}</span>
          </div>
        )}
      </div>
    </Card>
  )
}

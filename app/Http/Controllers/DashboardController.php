<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /** Haftalık trend grafiğinde gösterilecek hafta sayısı. */
    private const TREND_WEEKS = 8;

    public function index()
    {
        $isSuperAdmin = Auth::user()->hasRole('Süper Admin');

        $newOrdersToday = Order::whereDate('created_at', now()->toDateString())->count();
        $pendingOrders = Order::where('status', 'Bekliyor')->count();

        // Kritik stok eşiği kategoriden okunur (kategorisi olmayan ürünlerde 10)
        $criticalStockProducts = Product::leftJoin('categories', 'categories.id', '=', 'products.category_id')
            ->whereRaw('products.stock_quantity < COALESCE(categories.critical_stock_level, 10)')
            ->orderBy('products.stock_quantity')
            ->get(['products.id', 'products.name', 'products.sku', 'products.stock_quantity']);

        $stats = [
            'newOrdersToday' => $newOrdersToday,
            'pendingOrders' => $pendingOrders,
        ];

        if ($isSuperAdmin) {
            $stats['totalCustomers'] = Customer::count();
            $stats['monthlySales'] = Order::whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->whereIn('status', Order::REVENUE_STATUSES)
                ->sum('total_amount');
        }

        return Inertia::render('Dashboard', [
            'stats' => $stats,
            'criticalStockProducts' => $criticalStockProducts,
            'isSuperAdmin' => $isSuperAdmin,
            'charts' => [
                'weeklyOrders' => $this->weeklyOrders(),
                'statusDistribution' => $this->statusDistribution(),
                'topProducts' => $this->topProducts(),
            ],
        ]);
    }

    /**
     * Son 8 haftanın (bu hafta dahil) sipariş sayıları.
     * Gruplama PHP tarafında yapılır; böylece SQLite ve MySQL'de aynı sonucu verir.
     *
     * @return array<int, array{week: string, label: string, orders: int}>
     */
    private function weeklyOrders(): array
    {
        $thisWeek = CarbonImmutable::now()->startOfWeek();
        $firstWeek = $thisWeek->subWeeks(self::TREND_WEEKS - 1);

        $counts = Order::where('created_at', '>=', $firstWeek)
            ->pluck('created_at')
            ->countBy(fn ($date) => CarbonImmutable::parse($date)->startOfWeek()->toDateString());

        return collect(range(0, self::TREND_WEEKS - 1))
            ->map(function (int $i) use ($firstWeek, $counts) {
                $week = $firstWeek->addWeeks($i);

                $isCurrentWeek = $i === self::TREND_WEEKS - 1;

                return [
                    'week' => $week->toDateString(),
                    'label' => $isCurrentWeek ? 'Bu hafta' : $week->format('d.m'),
                    'orders' => (int) ($counts[$week->toDateString()] ?? 0),
                    'isCurrentWeek' => $isCurrentWeek,
                ];
            })
            ->all();
    }

    /**
     * Her durumdaki sipariş sayısı (sayısı 0 olan durumlar da listelenir).
     *
     * @return array<int, array{status: string, count: int}>
     */
    private function statusDistribution(): array
    {
        $counts = Order::select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        return collect(Order::STATUSES)
            ->map(fn (string $status) => [
                'status' => $status,
                'count' => (int) ($counts[$status] ?? 0),
            ])
            ->all();
    }

    /**
     * İptal edilmemiş siparişlerde en çok satılan 5 ürün (adet bazında).
     *
     * @return array<int, array{id: int, name: string, quantity: int}>
     */
    private function topProducts(): array
    {
        return OrderItem::query()
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('products', 'products.id', '=', 'order_items.product_id')
            ->where('orders.status', '!=', 'İptal')
            ->groupBy('products.id', 'products.name')
            ->orderByDesc('quantity')
            ->orderBy('products.name')
            ->limit(5)
            ->get([
                'products.id',
                'products.name',
                DB::raw('SUM(order_items.quantity) as quantity'),
            ])
            ->map(fn ($row) => [
                'id' => $row->id,
                'name' => $row->name,
                'quantity' => (int) $row->quantity,
            ])
            ->all();
    }
}

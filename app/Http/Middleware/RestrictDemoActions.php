<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Canlı demoda herkesin ortak kullandığı hesapları ve sunucuyu korur.
 * Okuma işlemleri ve sipariş, ürün, kampanya gibi değişiklikler serbesttir;
 * demo her yeniden başlatmada zaten sıfırlanır.
 */
class RestrictDemoActions
{
    public const MESSAGE = 'Demo modunda bu işlem kapalı. Kullanıcı yönetimi, şifre değişikliği ve dosya yükleme yerel kurulumda çalışır.';

    public function handle(Request $request, Closure $next)
    {
        if (! config('demo.enabled') || $request->isMethodSafe()) {
            return $next($request);
        }

        $blockedRoute = $request->route() && $request->routeIs(...config('demo.blocked_routes'));

        if ($blockedRoute || $request->allFiles() !== []) {
            return back()->with('error', self::MESSAGE);
        }

        return $next($request);
    }
}

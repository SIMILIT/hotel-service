<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class AdminOnly
{
    public function handle(Request $request, Closure $next)
    {
        if (!$request->user() || $request->user()->role !== 'Administrateur') {
            return response()->json(['error' => "Acc\u{00e8}s r\u{00e9}serv\u{00e9} aux administrateurs"], 403);
        }
        return $next($request);
    }
}
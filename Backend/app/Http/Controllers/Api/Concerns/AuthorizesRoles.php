<?php

namespace App\Http\Controllers\Api\Concerns;

use Illuminate\Http\Request;

trait AuthorizesRoles
{
    protected function ensureAdmin(Request $request): void
    {
        abort_if($request->user()?->role !== 'admin', 403, 'Admin access required.');
    }

    protected function ensureStudent(Request $request): void
    {
        abort_if($request->user()?->role !== 'student', 403, 'Student access required.');
    }
}

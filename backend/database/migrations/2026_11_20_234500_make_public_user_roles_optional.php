<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('role')->nullable()->change();
        });

        DB::table('users')
            ->whereIn('role', ['buyer', 'seller'])
            ->update(['role' => null]);

        $tableNames = config('permission.table_names');
        $columnNames = config('permission.column_names');
        $rolePivot = $columnNames['role_pivot_key'] ?? 'role_id';
        $roleIds = DB::table($tableNames['roles'])
            ->whereIn('name', ['buyer', 'seller'])
            ->where('guard_name', 'web')
            ->pluck('id');

        if ($roleIds->isNotEmpty()) {
            DB::table($tableNames['model_has_roles'])
                ->whereIn($rolePivot, $roleIds)
                ->where('model_type', 'App\\Features\\Auth\\Models\\User')
                ->delete();

            DB::table($tableNames['role_has_permissions'])
                ->whereIn($rolePivot, $roleIds)
                ->delete();

            DB::table($tableNames['roles'])
                ->whereIn('id', $roleIds)
                ->delete();
        }
    }

    public function down(): void
    {
        DB::table('users')->whereNull('role')->update(['role' => 'buyer']);

        DB::table('users')
            ->join('profiles', 'profiles.user_id', '=', 'users.id')
            ->where('profiles.profile_type', 'seller')
            ->update(['users.role' => 'seller']);

        $tableNames = config('permission.table_names');
        $columnNames = config('permission.column_names');
        $rolePivot = $columnNames['role_pivot_key'] ?? 'role_id';
        $modelMorphKey = $columnNames['model_morph_key'] ?? 'model_id';

        foreach (['buyer', 'seller'] as $name) {
            $roleId = DB::table($tableNames['roles'])
                ->where('name', $name)
                ->where('guard_name', 'web')
                ->value('id');

            if ($roleId === null) {
                $roleId = DB::table($tableNames['roles'])->insertGetId([
                    'name' => $name,
                    'guard_name' => 'web',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            $userIds = DB::table('users')->where('role', $name)->pluck('id');
            foreach ($userIds as $userId) {
                DB::table($tableNames['model_has_roles'])->insertOrIgnore([
                    $rolePivot => $roleId,
                    $modelMorphKey => $userId,
                    'model_type' => 'App\\Features\\Auth\\Models\\User',
                ]);
            }
        }

        Schema::table('users', function (Blueprint $table): void {
            $table->string('role')->nullable(false)->change();
        });
    }
};

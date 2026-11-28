<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('documents', 'content_text')) {
            Schema::table('documents', function (Blueprint $table) {
                $table->longText('content_text')->nullable()->after('description');
            });
        }

        try {
            Schema::table('documents', function (Blueprint $table) {
                $table->fullText('content_text');
            });
        } catch (\Throwable) {
            // TiDB Cloud Serverless requires a TiFlash replica for FULLTEXT indexes; skip if unsupported
        }
    }

    public function down(): void
    {
        try {
            Schema::table('documents', function (Blueprint $table) {
                $table->dropFullText(['content_text']);
            });
        } catch (\Throwable) {
        }

        if (Schema::hasColumn('documents', 'content_text')) {
            Schema::table('documents', function (Blueprint $table) {
                $table->dropColumn('content_text');
            });
        }
    }
};

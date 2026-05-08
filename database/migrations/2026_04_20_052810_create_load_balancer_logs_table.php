<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::create('load_balancer_logs', function (Blueprint $table) {
            $table->id();
            $table->string('server');
            $table->string('algorithm');
            $table->string('endpoint');
            $table->integer('response_time_ms')->nullable();
            $table->integer('active_connections')->default(0);
            $table->boolean('simulated_failure')->default(false);
            $table->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('load_balancer_logs'); }
};

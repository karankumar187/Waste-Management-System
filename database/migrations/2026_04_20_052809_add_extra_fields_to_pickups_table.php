<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('pickups', function (Blueprint $table) {
            $table->foreignId('citizen_id')->nullable()->after('bin_id')->constrained('users')->onDelete('set null');
            $table->enum('waste_type', ['dry', 'wet', 'hazardous'])->default('dry')->after('citizen_id');
            $table->boolean('is_scheduled')->default(false)->after('waste_type');
            $table->string('image_path')->nullable()->after('is_scheduled');
            $table->text('notes')->nullable()->after('image_path'); // citizen notes
            $table->text('driver_notes')->nullable()->after('notes');
            $table->string('incident_type')->nullable()->after('driver_notes');
            $table->decimal('citizen_rating', 2, 1)->nullable()->after('incident_type');
            $table->foreignId('service_zone_id')->nullable()->after('citizen_rating')->constrained('service_zones')->onDelete('set null');
        });
    }
    public function down(): void {
        Schema::table('pickups', function (Blueprint $table) {
            $table->dropColumn(['citizen_id','waste_type','is_scheduled','image_path','notes','driver_notes','incident_type','citizen_rating','service_zone_id']);
        });
    }
};

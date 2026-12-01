<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('chambre', function (Blueprint $table) {
            $table->integer('numeroChambre')->primary();
            $table->string('typeChambre', 50);
            $table->integer('capacite');
            $table->decimal('tarif', 10, 2);
            $table->text('caracteristiques')->nullable();
            $table->boolean('disponibilite')->default(true);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('chambre');
    }
};
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\LivreController;

Route::apiResource('livres', LivreController::class);

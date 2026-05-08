<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SystemConfiguration;
use Illuminate\Http\Request;

class ConfigurationController extends Controller
{
    public function index()
    {
        return response()->json(SystemConfiguration::all());
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'configs' => 'required|array',
            'configs.*.key' => 'required|string|exists:system_configurations,key',
            'configs.*.value' => 'required',
        ]);

        foreach ($data['configs'] as $configData) {
            $config = SystemConfiguration::where('key', $configData['key'])->first();
            if ($config) {
                $config->update(['value' => $configData['value']]);
            }
        }

        return response()->json(['message' => 'Configurations updated successfully']);
    }
}

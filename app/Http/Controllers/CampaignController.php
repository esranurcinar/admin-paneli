<?php

namespace App\Http\Controllers;

use App\Models\Campaign;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CampaignController extends Controller
{
    public function index()
    {
        return Inertia::render('Campaigns/Index', [
            'campaigns' => Campaign::with('category:id,name')->latest('starts_at')->get(),
        ]);
    }

    public function create()
    {
        return Inertia::render('Campaigns/Form', [
            'campaign' => null,
            'categories' => Category::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request)
    {
        Campaign::create($this->validated($request));

        return redirect()->route('campaigns.index')->with('success', 'Kampanya oluşturuldu.');
    }

    public function edit(Campaign $campaign)
    {
        return Inertia::render('Campaigns/Form', [
            'campaign' => [
                ...$campaign->only('id', 'name', 'category_id', 'discount_percent', 'is_active'),
                'starts_at' => $campaign->starts_at->format('Y-m-d\TH:i'),
                'ends_at' => $campaign->ends_at->format('Y-m-d\TH:i'),
            ],
            'categories' => Category::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, Campaign $campaign)
    {
        $campaign->update($this->validated($request));

        return redirect()->route('campaigns.index')->with('success', 'Kampanya güncellendi.');
    }

    public function destroy(Campaign $campaign)
    {
        $campaign->delete();

        return redirect()->route('campaigns.index')->with('success', 'Kampanya silindi.');
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'category_id' => ['required', 'exists:categories,id'],
            'discount_percent' => ['required', 'integer', 'between:1,90'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['required', 'date', 'after:starts_at'],
            'is_active' => ['required', 'boolean'],
        ], [
            'discount_percent.between' => 'İndirim oranı %1 ile %90 arasında olmalı.',
            'ends_at.after' => 'Bitiş tarihi başlangıçtan sonra olmalı.',
        ]);
    }
}

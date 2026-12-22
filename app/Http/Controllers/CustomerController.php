<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CustomerController extends Controller
{
    public function index(Request $request)
    {
        $customers = Customer::query()
            ->when($request->search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%");
                });
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Customers/Index', [
            'customers' => $customers,
            'filters'   => $request->only('search'),
        ]);
    }

    public function create()
    {
        return Inertia::render('Customers/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:customers,email',
            'phone' => 'nullable|string|max:30',
            'address' => 'nullable|string|max:1000',
            'status' => 'required|in:active,passive',
        ]);

        Customer::create($validated);

        return redirect()->route('customers.index')->with('success', 'Müşteri oluşturuldu.');
    }

    public function show(Customer $customer)
    {
        return redirect()->route('customers.edit', $customer);
    }

    public function edit(Customer $customer)
    {
        $customer->load('addresses');

        return Inertia::render('Customers/Edit', [
            'customer' => $customer,
        ]);
    }

    public function update(Request $request, Customer $customer)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:customers,email,' . $customer->id,
            'phone' => 'nullable|string|max:30',
            'address' => 'nullable|string|max:1000',
            'status' => 'required|in:active,passive',
        ]);

        $customer->update($validated);

        return redirect()->route('customers.index')->with('success', 'Müşteri güncellendi.');
    }

    public function destroy(Customer $customer)
    {
        if ($customer->orders()->exists()) {
            return back()->with('error', 'Siparişi olan müşteri silinemez. Bunun yerine durumunu "Pasif" yapabilirsiniz.');
        }

        $customer->delete();

        return redirect()->route('customers.index')->with('success', 'Müşteri silindi.');
    }
}

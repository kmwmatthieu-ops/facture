import React from 'react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatFCFA } from '@/lib/utils/currency';
import { getProducts, addProduct } from './actions';
import { Package, PlusCircle } from 'lucide-react';

export default async function CataloguePage() {
  const products = await getProducts();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Catalogue Produits & Prestations
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Articles récurrents pour accélérer la saisie des ventes express (les lignes libres restent possibles à tout moment).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste des articles */}
        <div className="lg:col-span-2 space-y-3">
          <Card>
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-sm font-bold text-slate-800">
                Articles disponibles ({products.length})
              </CardTitle>
            </CardHeader>

            <div className="divide-y divide-slate-100">
              {products.map((p: any) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-xs text-slate-900 block">{p.name}</span>
                    {p.description && <p className="text-[11px] text-slate-500">{p.description}</p>}
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">Par {p.unit}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-black text-sm text-slate-900">{formatFCFA(p.unit_price)}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Formulaire ajout article */}
        <div>
          <Card className="shadow-sm">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <PlusCircle className="h-4 w-4 text-blue-700" />
                Ajouter un article
              </CardTitle>
            </CardHeader>

            <form action={addProduct} className="space-y-3 pt-2">
              <Input
                label="Désignation de l'article *"
                name="name"
                placeholder="ex. Carton huile de palme 1L"
                required
              />

              <div className="grid grid-cols-2 gap-2">
                <Input
                  label="Prix unitaire (FCFA) *"
                  type="number"
                  name="unit_price"
                  placeholder="ex. 12500"
                  required
                />
                <Input
                  label="Unité (pièce, carton...) *"
                  name="unit"
                  defaultValue="unité"
                  required
                />
              </div>

              <Input
                label="Description (facultatif)"
                name="description"
                placeholder="ex. Carton de 12 bouteilles"
              />

              <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold mt-2">
                Enregistrer l'article
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}

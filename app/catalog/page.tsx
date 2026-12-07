'use client';

import { useState, useMemo } from 'react';
import { AppsIcon, FilterIcon, ListUnorderedIcon, SearchIcon } from '@primer/octicons-react';
import { PageHeader } from '@/components/ui';
import ProductGrid from '@/components/product/ProductGrid';
import { SAMPLE_PRODUCTS } from '@/app/lib/constants';

export default function CatalogPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  const categories = ['all', 'Ropa', 'Accesorios'];
  const sortOptions = [
    { value: 'name', label: 'Nombre' },
    { value: 'price-low', label: 'Precio: Menor a Mayor' },
    { value: 'price-high', label: 'Precio: Mayor a Menor' },
    { value: 'newest', label: 'Más Recientes' },
  ];

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = SAMPLE_PRODUCTS.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    // Sort products
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'newest':
          return b.id.localeCompare(a.id);
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }, [searchTerm, selectedCategory, sortBy]);

  return (
    <div className="min-h-screen bg-white">
      <PageHeader
        eyebrow="Catálogo"
        title="Todo el"
        titleItalic="merch."
        subtitle="Descubre todos nuestros productos del ecosistema ETH Cali"
      />
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:px-12 md:py-14">
        {/* Search and Filters */}
        <div className="bg-surface border border-line p-5 mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <SearchIcon size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dim" />
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-line rounded text-ink placeholder-dim focus:ring-2 focus:ring-ink/20 focus:border-ink focus:outline-none font-body"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 bg-white border border-line rounded text-ink focus:ring-2 focus:ring-ink/20 focus:border-ink focus:outline-none font-body"
            >
              <option value="all">Todas las categorías</option>
              {categories.slice(1).map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 bg-white border border-line rounded text-ink focus:ring-2 focus:ring-ink/20 focus:border-ink focus:outline-none font-body"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* View Mode */}
            <div className="flex border border-line overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 font-body ${viewMode === 'grid' ? 'bg-ink text-white' : 'bg-white text-muted hover:bg-surface hover:text-ink'}`}
              >
                <AppsIcon size={20} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 font-body ${viewMode === 'list' ? 'bg-ink text-white' : 'bg-white text-muted hover:bg-surface hover:text-ink'}`}
              >
                <ListUnorderedIcon size={20} />
              </button>
            </div>

            {/* Mobile Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center space-x-2 px-4 py-3 border border-line rounded bg-white text-ink hover:bg-surface font-body"
            >
              <FilterIcon size={20} />
              <span>FILTROS</span>
            </button>
          </div>

          {/* Mobile Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-line lg:hidden">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-ink mb-2 font-body">
                    CATEGORÍA
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-line rounded text-ink focus:ring-2 focus:ring-ink/20 focus:border-ink focus:outline-none font-body"
                  >
                    <option value="all">Todas las categorías</option>
                    {categories.slice(1).map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-ink mb-2 font-body">
                    ORDENAR POR
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-line rounded text-ink focus:ring-2 focus:ring-ink/20 focus:border-ink focus:outline-none font-body"
                  >
                    {sortOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Info */}
        <div className="flex justify-between items-center mb-6">
          <p className="font-mono text-[12px] uppercase tracking-[0.2em] text-label">
            Mostrando {filteredAndSortedProducts.length} de {SAMPLE_PRODUCTS.length} productos
          </p>
        </div>

        {/* Products Grid */}
        <ProductGrid 
          products={filteredAndSortedProducts}
          title=""
          subtitle=""
        />
      </div>
    </div>
  );
}

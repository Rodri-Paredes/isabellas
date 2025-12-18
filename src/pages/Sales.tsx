import { useState, useEffect } from 'react';
import { ShoppingCart, Minus, Plus, Trash2, Check, X } from 'lucide-react';
import Layout from '../components/Layout';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { 
  products as catalogProducts,
  classicFlavors,
  filledFlavors,
  calculateCustomPrice,
  validateFlavorSelection,
  type CustomOrder,
  type FlavorSelection,
  type ProductTemplate,
  type Flavor,
  type Presentation
} from '../data/catalogData';
import type { Product, SaleItem } from '../types';

export default function Sales() {
  const { products, branches, selectedBranch: globalSelectedBranch, addSale, updateStock } = useData();
  const { user } = useAuth();
  const [selectedBranch, setSelectedBranch] = useState('');
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Modal de personalización
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<ProductTemplate | null>(null);
  const [selectedPresentation, setSelectedPresentation] = useState<Presentation | null>(null);
  const [flavorSelections, setFlavorSelections] = useState<Record<string, number>>({});

  // Sincronizar con la sucursal seleccionada globalmente
  useEffect(() => {
    if (globalSelectedBranch) {
      setSelectedBranch(globalSelectedBranch);
      setCart([]);
    }
  }, [globalSelectedBranch]);

  // Abrir modal de personalización
  const openCustomModal = (product: Product) => {
    const template = catalogProducts.find(t => 
      product.metadata?.templateId === t.id
    );
    
    if (!template) return;

    const presentation = template.presentations?.find(p => 
      p.id === product.metadata?.presentationId
    );

    setSelectedProduct(product);
    setSelectedTemplate(template);
    setSelectedPresentation(presentation || null);
    setFlavorSelections({});
    setShowCustomModal(true);
  };

  // Cerrar modal
  const closeCustomModal = () => {
    setShowCustomModal(false);
    setSelectedProduct(null);
    setSelectedTemplate(null);
    setSelectedPresentation(null);
    setFlavorSelections({});
  };

  // Actualizar selección de sabor
  const updateFlavorQuantity = (flavorId: string, quantity: number) => {
    setFlavorSelections(prev => ({
      ...prev,
      [flavorId]: Math.max(0, quantity)
    }));
  };

  // Agregar producto personalizado al carrito
  const addCustomToCart = () => {
    if (!selectedProduct || !selectedTemplate || !selectedPresentation) return;

    const flavors: FlavorSelection[] = Object.entries(flavorSelections)
      .filter(([_, qty]) => qty > 0)
      .map(([flavorId, quantity]) => ({ flavorId, quantity }));

    const order: CustomOrder = {
      productId: selectedTemplate.id,
      presentationId: selectedPresentation.id,
      flavors
    };

    // Validar
    const validation = validateFlavorSelection(order);
    if (!validation.valid) {
      alert(validation.errors.join('\n'));
      return;
    }

    // Calcular precio
    const pricing = calculateCustomPrice(order);

    // Generar descripción de sabores
    const flavorDesc = flavors.map(f => {
      const flavor = selectedTemplate.flavors?.find(fl => fl.id === f.flavorId);
      return `${f.quantity}x ${flavor?.name}`;
    }).join(', ');

    // Agregar al carrito
    const newItem: SaleItem = {
      productId: selectedProduct.id,
      productName: `${selectedProduct.name} (${flavorDesc})`,
      quantity: 1,
      price: pricing.total,
      subtotal: pricing.total
    };

    setCart([...cart, newItem]);
    closeCustomModal();
  };

  // Agregar producto fijo al carrito
  const addToCart = (product: Product) => {
    // Si es personalizable, abrir modal
    if (product.metadata?.type === 'CUSTOMIZABLE' || product.metadata?.type === 'COMBO') {
      openCustomModal(product);
      return;
    }

    // Producto fijo
    const stock = product.stockByBranch[selectedBranch] || 0;
    const inCart = cart.find((item) => item.productId === product.id);
    const inCartQty = inCart?.quantity || 0;

    if (inCartQty >= stock) {
      alert(`Stock insuficiente. Disponible: ${stock}`);
      return;
    }

    if (inCart) {
      setCart(
        cart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.price }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          productName: product.name,
          quantity: 1,
          price: product.price,
          subtotal: product.price,
        },
      ]);
    }
  };

  const updateQuantity = (productId: string, change: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const stock = product.stockByBranch[selectedBranch] || 0;
    
    setCart(
      cart
        .map((item) => {
          if (item.productId === productId) {
            const newQuantity = item.quantity + change;
            if (newQuantity <= 0) return null;
            if (newQuantity > stock) {
              alert(`Stock insuficiente. Máximo: ${stock}`);
              return item;
            }
            return { ...item, quantity: newQuantity, subtotal: newQuantity * item.price };
          }
          return item;
        })
        .filter((item): item is SaleItem => item !== null)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const completeSale = () => {
    if (!selectedBranch) {
      alert('Selecciona una sucursal');
      return;
    }

    if (cart.length === 0) {
      alert('El carrito está vacío');
      return;
    }

    const branch = branches.find((b) => b.id === selectedBranch);
    const total = cart.reduce((sum, item) => sum + item.subtotal, 0);

    addSale({
      branchId: selectedBranch,
      branchName: branch?.name || '',
      date: new Date().toISOString(),
      items: cart,
      total,
      cashier: user?.name || 'Usuario',
    });

    cart.forEach((item) => {
      updateStock(item.productId, selectedBranch, item.quantity);
    });

    setCart([]);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const total = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const availableProducts = products.filter(
    (p) => !selectedBranch || (p.stockByBranch[selectedBranch] || 0) > 0
  );

  // Agrupar productos por categoría
  const productsByCategory = availableProducts.reduce((acc, product) => {
    const category = product.category || 'Otros';
    if (!acc[category]) acc[category] = [];
    acc[category].push(product);
    return acc;
  }, {} as Record<string, Product[]>);

  return (
    <Layout>
      <div className="h-full flex flex-col lg:flex-row gap-4 lg:gap-6 pb-20 lg:pb-0">
        {/* Panel de productos */}
        <div className="flex-1 overflow-y-auto">
          <div className="mb-4 lg:mb-6">
            <h1 className="text-2xl lg:text-3xl font-bold text-isabella-navy mb-3 lg:mb-4">Nueva Venta</h1>
            
            <div className="bg-white rounded-lg shadow-sm p-3 lg:p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sucursal
              </label>
              <select
                value={selectedBranch}
                onChange={(e) => {
                  setSelectedBranch(e.target.value);
                  setCart([]);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-isabella-navy text-sm lg:text-base"
              >
                <option value="">Selecciona una sucursal</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!selectedBranch ? (
            <div className="bg-isabella-cream-light rounded-lg p-8 text-center">
              <ShoppingCart className="mx-auto mb-4 text-isabella-navy opacity-50" size={48} />
              <p className="text-gray-600">Selecciona una sucursal para comenzar</p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(productsByCategory).map(([category, categoryProducts]) => (
                <div key={category}>
                  <h2 className="text-lg lg:text-xl font-semibold text-isabella-navy mb-3 border-b-2 border-isabella-accent pb-2">
                    {category}
                  </h2>
                  <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 lg:gap-4">
                    {categoryProducts.map((product) => {
                      const stock = product.stockByBranch[selectedBranch] || 0;
                      const inCart = cart.find((item) => item.productId === product.id);
                      const inCartQty = inCart?.quantity || 0;
                      const available = stock - inCartQty;
                      const isCustomizable = product.metadata?.type === 'CUSTOMIZABLE' || product.metadata?.type === 'COMBO';

                      return (
                        <button
                          key={product.id}
                          onClick={() => addToCart(product)}
                          disabled={!isCustomizable && available <= 0}
                          className={`bg-white rounded-lg shadow-sm overflow-hidden text-left transition-all hover:shadow-md ${
                            !isCustomizable && available <= 0 ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'
                          }`}
                        >
                          <div className="aspect-square overflow-hidden bg-gray-100">
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="p-3">
                            <h3 className="font-semibold text-isabella-navy mb-1 text-sm lg:text-base line-clamp-2">
                              {product.name}
                            </h3>
                            <p className="text-isabella-accent font-bold text-base lg:text-lg mb-2">
                              Bs. {product.price.toFixed(2)}
                            </p>
                            {isCustomizable ? (
                              <span className="inline-block bg-isabella-navy text-white text-xs px-2 py-1 rounded">
                                Personalizable
                              </span>
                            ) : (
                              <p className={`text-xs lg:text-sm ${available > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {available > 0 ? `Stock: ${available}` : 'Sin stock'}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Panel del carrito - Mobile: Fixed Bottom */}
        <div className="lg:w-96 lg:sticky lg:top-20 lg:self-start">
          <div className="bg-white rounded-lg shadow-lg p-4 lg:p-6 max-h-[calc(100vh-6rem)] flex flex-col">
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-200">
              <ShoppingCart className="text-isabella-navy" size={24} />
              <h2 className="text-xl font-bold text-isabella-navy">Carrito</h2>
              <span className="ml-auto bg-isabella-navy text-white px-3 py-1 rounded-full text-sm">
                {cart.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto mb-4 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <ShoppingCart className="mx-auto mb-2 opacity-30" size={48} />
                  <p className="text-sm">Carrito vacío</p>
                </div>
              ) : (
                cart.map((item, index) => (
                  <div
                    key={`${item.productId}-${index}`}
                    className="bg-isabella-cream-light rounded-lg p-3 border border-isabella-cream"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-sm flex-1 pr-2">{item.productName}</h3>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-red-500 hover:text-red-700 flex-shrink-0"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.productId, -1)}
                          className="bg-white border border-gray-300 rounded p-1 hover:bg-gray-50"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="font-semibold w-8 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, 1)}
                          className="bg-white border border-gray-300 rounded p-1 hover:bg-gray-50"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-600">Bs. {item.price.toFixed(2)} c/u</p>
                        <p className="font-bold text-isabella-accent">Bs. {item.subtotal.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-gray-200 pt-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold text-isabella-navy">Total</span>
                <span className="text-2xl font-bold text-isabella-accent">Bs. {total.toFixed(2)}</span>
              </div>

              <button
                onClick={completeSale}
                disabled={cart.length === 0}
                className={`w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors ${
                  cart.length === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-isabella-navy text-white hover:bg-opacity-90'
                }`}
              >
                <Check size={20} />
                Completar Venta
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de personalización */}
      {showCustomModal && selectedTemplate && selectedPresentation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-isabella-navy">{selectedTemplate.name}</h2>
                <p className="text-sm text-gray-600">{selectedPresentation.name} - Bs. {selectedPresentation.basePrice}</p>
              </div>
              <button onClick={closeCustomModal} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <div className="p-6">
              {/* Descripción del producto */}
              {selectedTemplate.description && (
                <div className="mb-6 p-4 bg-isabella-cream-light rounded-lg">
                  <p className="text-sm text-gray-700">{selectedTemplate.description}</p>
                </div>
              )}

              {/* Indicador de progreso */}
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Seleccionadas:</span>
                  <span className={`font-bold ${
                    Object.values(flavorSelections).reduce((a, b) => a + b, 0) === selectedPresentation.quantity
                      ? 'text-green-600'
                      : 'text-isabella-accent'
                  }`}>
                    {Object.values(flavorSelections).reduce((a, b) => a + b, 0)} / {selectedPresentation.quantity}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-isabella-navy rounded-full h-2 transition-all"
                    style={{
                      width: `${Math.min(100, (Object.values(flavorSelections).reduce((a, b) => a + b, 0) / selectedPresentation.quantity) * 100)}%`
                    }}
                  />
                </div>
              </div>

              {/* Cookie Mix - Separar clásicas y rellenas */}
              {selectedTemplate.type === 'COMBO' && selectedPresentation.classicCount && selectedPresentation.filledCount ? (
                <>
                  {/* Cookies Clásicas */}
                  <div className="mb-6">
                    <h3 className="font-semibold text-isabella-navy mb-3 flex justify-between">
                      <span>Cookies Clásicas</span>
                      <span className="text-sm text-gray-600">
                        {Object.entries(flavorSelections)
                          .filter(([id]) => classicFlavors.some(f => f.id === id))
                          .reduce((sum, [_, qty]) => sum + qty, 0)} / {selectedPresentation.classicCount}
                      </span>
                    </h3>
                    <div className="space-y-3">
                      {classicFlavors.map((flavor) => (
                        <FlavorSelector
                          key={flavor.id}
                          flavor={flavor}
                          quantity={flavorSelections[flavor.id] || 0}
                          onChange={(qty) => updateFlavorQuantity(flavor.id, qty)}
                          max={selectedPresentation.classicCount!}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Cookies Rellenas */}
                  <div className="mb-6">
                    <h3 className="font-semibold text-isabella-navy mb-3 flex justify-between">
                      <span>Cookies Rellenas</span>
                      <span className="text-sm text-gray-600">
                        {Object.entries(flavorSelections)
                          .filter(([id]) => filledFlavors.some(f => f.id === id))
                          .reduce((sum, [_, qty]) => sum + qty, 0)} / {selectedPresentation.filledCount}
                      </span>
                    </h3>
                    <div className="space-y-3">
                      {filledFlavors.map((flavor) => (
                        <FlavorSelector
                          key={flavor.id}
                          flavor={flavor}
                          quantity={flavorSelections[flavor.id] || 0}
                          onChange={(qty) => updateFlavorQuantity(flavor.id, qty)}
                          max={selectedPresentation.filledCount!}
                        />
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                /* Producto normal - todos los sabores juntos */
                <div className="mb-6">
                  <h3 className="font-semibold text-isabella-navy mb-3">Selecciona tus sabores</h3>
                  <div className="space-y-3">
                    {selectedTemplate.flavors?.map((flavor) => (
                      <FlavorSelector
                        key={flavor.id}
                        flavor={flavor}
                        quantity={flavorSelections[flavor.id] || 0}
                        onChange={(qty) => updateFlavorQuantity(flavor.id, qty)}
                        max={selectedPresentation.quantity}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Resumen de precio */}
              {Object.values(flavorSelections).some(v => v > 0) && (
                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Precio base:</span>
                    <span>Bs. {selectedPresentation.basePrice}</span>
                  </div>
                  {(() => {
                    const flavors: FlavorSelection[] = Object.entries(flavorSelections)
                      .filter(([_, qty]) => qty > 0)
                      .map(([flavorId, quantity]) => ({ flavorId, quantity }));
                    
                    const order: CustomOrder = {
                      productId: selectedTemplate.id,
                      presentationId: selectedPresentation.id,
                      flavors
                    };
                    
                    try {
                      const pricing = calculateCustomPrice(order);
                      if (pricing.surcharges > 0) {
                        return (
                          <>
                            <div className="flex justify-between text-sm text-isabella-accent">
                              <span>Recargos:</span>
                              <span>Bs. {pricing.surcharges}</span>
                            </div>
                            <div className="flex justify-between font-bold text-lg border-t pt-2">
                              <span>Total:</span>
                              <span className="text-isabella-accent">Bs. {pricing.total}</span>
                            </div>
                          </>
                        );
                      }
                    } catch (e) {
                      // Ignore
                    }
                    return null;
                  })()}
                </div>
              )}

              {/* Botón agregar */}
              <button
                onClick={addCustomToCart}
                className="w-full mt-6 bg-isabella-navy text-white py-3 rounded-lg font-semibold hover:bg-opacity-90 transition-colors"
              >
                Agregar al Carrito
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notificación de éxito */}
      {showSuccess && (
        <div className="fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in z-50">
          <Check size={20} />
          <span>¡Venta completada con éxito!</span>
        </div>
      )}
    </Layout>
  );
}

// Componente para selector de sabor
function FlavorSelector({ 
  flavor, 
  quantity, 
  onChange, 
  max 
}: { 
  flavor: Flavor; 
  quantity: number; 
  onChange: (qty: number) => void; 
  max: number;
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3">
      <div className="flex justify-between items-center mb-2">
        <div className="flex-1">
          <h4 className="font-medium text-sm">{flavor.name}</h4>
          {flavor.surcharge > 0 && (
            <span className="text-xs text-isabella-accent font-semibold">+Bs. {flavor.surcharge} c/u</span>
          )}
          {flavor.seasonal && (
            <span className="text-xs text-purple-600 ml-2">⏰ Semanal</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onChange(quantity - 1)}
            disabled={quantity === 0}
            className="bg-gray-100 border border-gray-300 rounded p-1 hover:bg-gray-200 disabled:opacity-50"
          >
            <Minus size={16} />
          </button>
          <span className="font-bold w-8 text-center">{quantity}</span>
          <button
            onClick={() => onChange(quantity + 1)}
            disabled={quantity >= max}
            className="bg-isabella-navy text-white rounded p-1 hover:bg-opacity-90 disabled:opacity-50"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
      {quantity > 0 && flavor.surcharge > 0 && (
        <div className="text-xs text-gray-600 text-right">
          Recargo: Bs. {(quantity * flavor.surcharge).toFixed(2)}
        </div>
      )}
    </div>
  );
}

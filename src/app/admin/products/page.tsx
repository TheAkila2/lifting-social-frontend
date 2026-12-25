'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { FaPlus, FaEdit, FaTrash, FaUpload, FaTimes, FaImage, FaEye, FaEyeSlash } from 'react-icons/fa'
import AdminPageHeader from '@/components/admin/AdminPageHeader'
import AdminCard from '@/components/admin/AdminCard'

export default function AdminProducts() {
  const { user } = useAuth()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Show consistent loading state during hydration
  if (!mounted || !user) {
    return (
      <div className="min-h-screen bg-zinc-50 pt-2 pb-12">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center">
            <div className="text-zinc-600">Loading...</div>
          </div>
        </div>
      </div>
    )
  }

  return <AdminProductsContent user={user} router={router} />
}

function AdminProductsContent({ user, router }: { user: any; router: any }) {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState<any>(null)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    price: '',
    comparePrice: '',
    image: '',
    images: [] as string[],
    description: '',
    category: 'men',
    subcategory: '',
    inventory: '0',
    inStock: true,
    featured: false,
    visible: true,
    sizes: [] as string[],
    colors: [] as string[],
    material: '',
    care: '',
    servings: '',
    features: [] as string[],
    shippingType: 'free' as 'free' | 'paid',
    shippingAmount: '0',
  })
  const [newSize, setNewSize] = useState('')
  const [newColor, setNewColor] = useState('')
  const [newFeature, setNewFeature] = useState('')

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      const res = await api.get('/products?includeHidden=true')
      setProducts(res.data)
      setLoading(false)
    } catch (err) {
      console.error('Failed to load products', err)
      setLoading(false)
    }
  }

  const toggleVisible = async (product: any) => {
    try {
      const next = product.visible === false
      await api.put(`/products/${product.id}`, { visible: next })
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, visible: next } : p))
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update visibility')
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    const uploadedUrls: string[] = []

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const formDataUpload = new FormData()
        formDataUpload.append('file', file)

        const response = await api.post('/uploads', formDataUpload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })

        if (response.data.url) {
          uploadedUrls.push(response.data.url)
        }
      }

      // Set first image as main image
      const newImages = [...formData.images, ...uploadedUrls]
      setFormData({
        ...formData,
        image: newImages[0] || '',
        images: newImages,
      })

      alert(`Successfully uploaded ${uploadedUrls.length} image(s)`)
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to upload images')
    } finally {
      setUploading(false)
    }
  }

  const removeImage = (index: number) => {
    const newImages = formData.images.filter((_, i) => i !== index)
    setFormData({
      ...formData,
      images: newImages,
      image: newImages[0] || '',
    })
  }

  const setMainImage = (index: number) => {
    const newImages = [...formData.images]
    const [selectedImage] = newImages.splice(index, 1)
    newImages.unshift(selectedImage)
    setFormData({
      ...formData,
      images: newImages,
      image: selectedImage,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        comparePrice: formData.comparePrice ? Number(formData.comparePrice) : undefined,
        inventory: Number(formData.inventory),
        shippingAmount: formData.shippingType === 'paid' ? Number(formData.shippingAmount) : 0,
      }

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload)
      } else {
        await api.post('/products', payload)
      }

      setShowForm(false)
      setEditingProduct(null)
      resetForm()
      loadProducts()
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save product')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return
    try {
      console.log('Deleting product with ID:', id)
      const response = await api.delete(`/products/${id}`)
      console.log('Delete response:', response.data)
      alert('Product deleted successfully!')
      loadProducts()
    } catch (err: any) {
      console.error('Delete error:', err)
      const errorMsg = err.response?.data?.message || err.message || 'Failed to delete product'
      alert(`Error: ${errorMsg}`)
    }
  }

  const handleEdit = (product: any) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      slug: product.slug,
      price: product.price.toString(),
      comparePrice: product.comparePrice?.toString() || '',
      image: product.image || '',
      images: product.images || [],
      description: product.description || '',
      category: product.category || 'men',
      subcategory: product.subcategory || '',
      inventory: product.inventory?.toString() || '0',
      inStock: product.inStock !== false,
      featured: product.featured || false,
      visible: product.visible !== false,
      sizes: product.sizes || [],
      colors: product.colors || [],
      material: product.material || '',
      care: product.care || '',
      servings: product.servings || '',
      features: product.features || [],
      shippingType: product.shippingType || 'free',
      shippingAmount: product.shippingAmount?.toString() || '0',
    })
    setShowForm(true)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      price: '',
      comparePrice: '',
      image: '',
      images: [],
      description: '',
      category: 'men',
      subcategory: '',
      inventory: '0',
      inStock: true,
      featured: false,
      visible: true,
      sizes: [],
      colors: [],
      material: '',
      care: '',
      servings: '',
      features: [],
      shippingType: 'free',
      shippingAmount: '0',
    })
  }

  const addSize = () => {
    if (newSize.trim() && !formData.sizes.includes(newSize.trim())) {
      setFormData({ ...formData, sizes: [...formData.sizes, newSize.trim()] })
      setNewSize('')
    }
  }

  const removeSize = (size: string) => {
    setFormData({ ...formData, sizes: formData.sizes.filter(s => s !== size) })
  }

  const addColor = () => {
    if (newColor.trim() && !formData.colors.includes(newColor.trim())) {
      setFormData({ ...formData, colors: [...formData.colors, newColor.trim()] })
      setNewColor('')
    }
  }

  const removeColor = (color: string) => {
    setFormData({ ...formData, colors: formData.colors.filter(c => c !== color) })
  }

  const addFeature = () => {
    if (newFeature.trim() && !formData.features.includes(newFeature.trim())) {
      setFormData({ ...formData, features: [...formData.features, newFeature.trim()] })
      setNewFeature('')
    }
  }

  const removeFeature = (index: number) => {
    setFormData({ ...formData, features: formData.features.filter((_, i) => i !== index) })
  }

  return (
    <div className="min-h-screen bg-zinc-50 pt-2 pb-12">
      <div className="px-4 sm:px-6 lg:px-8">
        <AdminPageHeader
          title="Products"
          subtitle="Manage your shop items"
          actions={
            <button
              onClick={() => {
                setShowForm(!showForm)
                setEditingProduct(null)
                resetForm()
              }}
              className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-sm px-4 py-2.5 rounded-[10px] transition-colors"
            >
              <FaPlus className="text-xs" />
              <span>Add Product</span>
            </button>
          }
        />

        {/* Form */}
        {showForm && (
          <AdminCard className="mb-6">
            <h2 className="text-xl font-display font-semibold text-zinc-900 mb-6">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Slug *</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="input-field"
                    placeholder="product-name-slug"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Price (LKR) *</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Compare Price (LKR)</label>
                  <input
                    type="number"
                    value={formData.comparePrice}
                    onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value })}
                    className="input-field"
                    placeholder="Original price for discount display"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Main Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value, subcategory: '' })}
                    className="input-field"
                    required
                  >
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="accessories">Accessories</option>
                    <option value="supplements">Supplements</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Subcategory</label>
                  <select
                    value={formData.subcategory}
                    onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select subcategory...</option>
                    {formData.category === 'men' && (
                      <>
                        <option value="T-Shirts">T-Shirts</option>
                        <option value="Tanks">Tanks</option>
                        <option value="Hoodies">Hoodies</option>
                        <option value="Shorts">Shorts</option>
                        <option value="Joggers">Joggers</option>
                        <option value="Compression">Compression</option>
                      </>
                    )}
                    {formData.category === 'women' && (
                      <>
                        <option value="Sports Bras">Sports Bras</option>
                        <option value="Leggings">Leggings</option>
                        <option value="Tops">Tops</option>
                        <option value="Shorts">Shorts</option>
                        <option value="Hoodies">Hoodies</option>
                        <option value="Sets">Sets</option>
                      </>
                    )}
                    {formData.category === 'accessories' && (
                      <>
                        <option value="Belts">Belts</option>
                        <option value="Wraps">Wraps</option>
                        <option value="Straps">Straps</option>
                        <option value="Bags">Bags</option>
                        <option value="Knee Sleeves">Knee Sleeves</option>
                        <option value="Grips">Grips</option>
                        <option value="Shakers/Bottles">Shakers/Bottles</option>
                      </>
                    )}
                    {formData.category === 'supplements' && (
                      <>
                        <option value="Protein">Protein</option>
                        <option value="Pre-Workout">Pre-Workout</option>
                        <option value="Creatine">Creatine</option>
                        <option value="Vitamins">Vitamins</option>
                        <option value="Recovery">Recovery</option>
                        <option value="Energy">Energy</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Inventory</label>
                  <input
                    type="number"
                    value={formData.inventory}
                    onChange={(e) => setFormData({ ...formData, inventory: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Image Upload */}
              <div className="border-t border-brand-light/10 pt-6">
                <label className="block text-sm font-semibold mb-3">Product Images</label>
                <div className="space-y-4">
                  {/* Upload Button */}
                  <div>
                    <input
                      type="file"
                      id="image-upload"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                    <label
                      htmlFor="image-upload"
                      className={`btn-outline flex items-center justify-center space-x-2 cursor-pointer ${
                        uploading ? 'opacity-50 cursor-not-allowed' : ''
                      }`}
                    >
                      {uploading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-brand-accent border-t-transparent" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <FaUpload />
                          <span>Upload Images</span>
                        </>
                      )}
                    </label>
                    <p className="text-xs text-brand-light/50 mt-2">
                      Upload multiple images. First image will be the main product image.
                    </p>
                  </div>

                  {/* Image Preview Grid */}
                  {formData.images.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {formData.images.map((img, index) => (
                        <div key={index} className="relative group">
                          <div 
                            onClick={() => setMainImage(index)}
                            className="aspect-square rounded-lg overflow-hidden bg-zinc-100 border border-zinc-200 cursor-pointer hover:border-zinc-400 transition-colors"
                          >
                            {img ? (
                              <img
                                src={img}
                                alt={`Product ${index + 1}`}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <FaImage className="text-3xl text-brand-light/30" />
                              </div>
                            )}
                          </div>
                          {index === 0 && (
                            <div className="absolute top-2 left-2 bg-brand-primary text-white text-xs px-2 py-1 rounded">
                              Main
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute top-2 right-2 bg-blue-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Or use URL */}
                  <div>
                    <label className="block text-sm font-semibold mb-2">Or paste image URL</label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        placeholder="https://example.com/image.jpg"
                        className="input-field flex-1"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            const url = (e.target as HTMLInputElement).value.trim()
                            if (url) {
                              setFormData({
                                ...formData,
                                images: [...formData.images, url],
                                image: formData.image || url,
                              })
                              ;(e.target as HTMLInputElement).value = ''
                            }
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={(e) => {
                          const input = e.currentTarget.previousElementSibling as HTMLInputElement
                          const url = input.value.trim()
                          if (url) {
                            setFormData({
                              ...formData,
                              images: [...formData.images, url],
                              image: formData.image || url,
                            })
                            input.value = ''
                          }
                        }}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-semibold mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field"
                  rows={4}
                  placeholder="Detailed product description..."
                />
              </div>

              {/* Sizes/Flavours */}
              <div className="border-t border-brand-light/10 pt-6">
                <label className="block text-sm font-semibold mb-3">
                  {formData.category === 'supplements' ? 'Available Flavours' : 'Available Sizes'}
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.sizes.map((size) => (
                    <span
                      key={size}
                      className="bg-brand-accent/20 text-brand-accent px-3 py-1 rounded-full text-sm flex items-center space-x-2"
                    >
                      <span>{size}</span>
                      <button
                        type="button"
                        onClick={() => removeSize(size)}
                        className="hover:text-blue-400"
                      >
                        <FaTimes className="text-xs" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSize())}
                    placeholder={formData.category === 'supplements' ? 'e.g., Chocolate, Vanilla, Strawberry' : 'e.g., S, M, L, XL'}
                    className="input-field flex-1"
                  />
                  <button type="button" onClick={addSize} className="btn-outline">
                    {formData.category === 'supplements' ? 'Add Flavour' : 'Add Size'}
                  </button>
                </div>
              </div>

              {/* Colors - Only show for non-supplement products */}
              {formData.category !== 'supplements' && (
                <div className="border-t border-brand-light/10 pt-6">
                  <label className="block text-sm font-semibold mb-3">Available Colors</label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {formData.colors.map((color) => (
                      <span
                        key={color}
                        className="bg-brand-secondary/20 text-brand-secondary px-3 py-1 rounded-full text-sm flex items-center space-x-2"
                      >
                        <span>{color}</span>
                        <button
                          type="button"
                          onClick={() => removeColor(color)}
                          className="hover:text-blue-400"
                        >
                          <FaTimes className="text-xs" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={newColor}
                      onChange={(e) => setNewColor(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())}
                      placeholder="e.g., Black, Navy, Red"
                      className="input-field flex-1"
                    />
                    <button type="button" onClick={addColor} className="btn-outline">
                      Add Color
                    </button>
                  </div>
                </div>
              )}

              {/* Material & Care OR Servings */}
              {formData.category === 'supplements' ? (
                <div className="border-t border-brand-light/10 pt-6">
                  <label className="block text-sm font-semibold mb-2">Servings</label>
                  <input
                    type="text"
                    value={formData.servings}
                    onChange={(e) => setFormData({ ...formData, servings: e.target.value })}
                    className="input-field"
                    placeholder="e.g., 30 servings, 60 servings"
                  />
                </div>
              ) : (
                <div className="border-t border-brand-light/10 pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Material</label>
                    <input
                      type="text"
                      value={formData.material}
                      onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                      className="input-field"
                      placeholder="e.g., 100% Cotton"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Care Instructions</label>
                    <input
                      type="text"
                      value={formData.care}
                      onChange={(e) => setFormData({ ...formData, care: e.target.value })}
                      className="input-field"
                      placeholder="e.g., Machine wash cold"
                    />
                  </div>
                </div>
              )}

              {/* Features */}
              <div className="border-t border-brand-light/10 pt-6">
                <label className="block text-sm font-semibold mb-3">Product Features / Details</label>
                <ul className="space-y-2 mb-3">
                  {formData.features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-start justify-between bg-zinc-100 px-4 py-3 rounded-lg"
                    >
                      <span className="text-sm whitespace-pre-wrap flex-1 pr-4">{feature}</span>
                      <button
                        type="button"
                        onClick={() => removeFeature(index)}
                        className="text-blue-400 hover:text-blue-300 flex-shrink-0"
                      >
                        <FaTimes />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="space-y-2">
                  <textarea
                    value={newFeature}
                    onChange={(e) => setNewFeature(e.target.value)}
                    placeholder="Add a product feature or detailed paragraph...&#10;&#10;You can add multiple lines for longer descriptions."
                    className="input-field w-full min-h-[100px] resize-y"
                    rows={4}
                  />
                  <button type="button" onClick={addFeature} className="btn-outline w-full">
                    Add Feature / Paragraph
                  </button>
                </div>
              </div>

              {/* Shipping Configuration */}
              <div className="border-t border-brand-light/10 pt-6">
                <label className="block text-sm font-semibold mb-3">Shipping Configuration</label>
                <div className="space-y-4">
                  <div className="flex items-center space-x-6">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="shippingType"
                        value="free"
                        checked={formData.shippingType === 'free'}
                        onChange={(e) => setFormData({ ...formData, shippingType: 'free', shippingAmount: '0' })}
                        className="w-4 h-4"
                      />
                      <span>Free Delivery</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="shippingType"
                        value="paid"
                        checked={formData.shippingType === 'paid'}
                        onChange={(e) => setFormData({ ...formData, shippingType: 'paid' })}
                        className="w-4 h-4"
                      />
                      <span>Paid Delivery</span>
                    </label>
                  </div>
                  {formData.shippingType === 'paid' && (
                    <div>
                      <label className="block text-sm font-medium mb-2">Shipping Amount (LKR)</label>
                      <input
                        type="number"
                        value={formData.shippingAmount}
                        onChange={(e) => setFormData({ ...formData, shippingAmount: e.target.value })}
                        className="input-field max-w-xs"
                        placeholder="e.g., 500"
                        min="0"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Checkboxes */}
              <div className="flex items-center space-x-6 border-t border-brand-light/10 pt-6 flex-wrap gap-y-3">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.inStock}
                    onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                    className="w-5 h-5"
                  />
                  <span>In Stock</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="w-5 h-5"
                  />
                  <span>Featured Product</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.visible}
                    onChange={(e) => setFormData({ ...formData, visible: e.target.checked })}
                    className="w-5 h-5"
                  />
                  <span>Visible on Shop</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex space-x-4 border-t border-brand-light/10 pt-6">
                <button type="submit" className="btn-primary">
                  {editingProduct ? 'Update Product' : 'Create Product'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setEditingProduct(null)
                    resetForm()
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </AdminCard>
        )}

        {/* Products List */}
        <AdminCard>
          <h2 className="text-lg font-display font-semibold text-zinc-900 mb-5">All Products ({products.length})</h2>
          {loading ? (
            <p className="text-center py-8 text-zinc-500">Loading...</p>
          ) : products.length === 0 ? (
            <p className="text-center py-8 text-zinc-500">No products yet. Add your first one!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-brand-light/20">
                    <th className="text-left py-3 px-4">Image</th>
                    <th className="text-left py-3 px-4">Name</th>
                    <th className="text-left py-3 px-4">Price</th>
                    <th className="text-left py-3 px-4">Category</th>
                    <th className="text-left py-3 px-4">Subcategory</th>
                    <th className="text-left py-3 px-4">Stock</th>
                    <th className="text-center py-3 px-4">Featured</th>
                    <th className="text-right py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className={`border-b border-zinc-200 hover:bg-zinc-50 ${product.visible === false ? 'opacity-60' : ''}`}
                    >
                      <td className="py-3 px-4">
                        {product.image ? (
                          <img src={product.image} alt={product.name} className="w-12 h-12 object-cover rounded" />
                        ) : (
                          <div className="w-12 h-12 bg-zinc-200 rounded flex items-center justify-center">
                            <FaImage className="text-zinc-400" />
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-semibold">
                        <div className="flex items-center gap-2">
                          <span>{product.name}</span>
                          {product.visible === false && (
                            <span className="text-[10px] uppercase tracking-wide bg-zinc-200 text-zinc-700 px-2 py-0.5 rounded">
                              Hidden
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">LKR {product.price?.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className="capitalize inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-700">
                          {product.category}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {product.subcategory && (
                          <span className="text-xs text-zinc-600">{product.subcategory}</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={product.inStock ? 'text-green-600' : 'text-red-600'}>
                          {product.inStock ? `${product.inventory || 0} in stock` : 'Out of stock'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {product.featured ? '⭐' : ''}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => toggleVisible(product)}
                            title={product.visible === false ? 'Show product on shop' : 'Hide product from shop'}
                            className={`p-2 ${product.visible === false ? 'text-zinc-400 hover:text-zinc-600' : 'text-green-600 hover:text-green-700'}`}
                          >
                            {product.visible === false ? <FaEyeSlash /> : <FaEye />}
                          </button>
                          <button
                            onClick={() => handleEdit(product)}
                            className="text-brand-accent hover:text-brand-primary p-2"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="text-red-500 hover:text-red-600 p-2"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </AdminCard>
      </div>
    </div>
  )
}

'use client'

import { useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { Upload, X, FileText, Image as ImageIcon } from 'lucide-react'

type MenuUploadProps = {
  currentMenuUrl?: string | null
  onMenuUploaded: (url: string) => void
  restaurantId: string
}

export default function MenuUpload({ currentMenuUrl, onMenuUploaded, restaurantId }: MenuUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentMenuUrl || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadMenu = async (file: File) => {
    try {
      setUploading(true)

      // Validate file type
      const validTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
      if (!validTypes.includes(file.type)) {
        alert('Please upload a PDF or image file (JPG, PNG)')
        return
      }

      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File must be less than 10MB')
        return
      }

      // Create unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `menu-${restaurantId}-${Date.now()}.${fileExt}`
      const filePath = `${fileName}`

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('restaurant-images')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        })

      if (uploadError) {
        throw uploadError
      }

      // Get public URL
      const { data } = supabase.storage
        .from('restaurant-images')
        .getPublicUrl(filePath)

      const publicUrl = data.publicUrl

      setPreviewUrl(publicUrl)
      onMenuUploaded(publicUrl)

    } catch (error) {
      console.error('Error uploading menu:', error)
      alert('Error uploading menu file')
    } finally {
      setUploading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      uploadMenu(file)
    }
  }

  const removeMenu = () => {
    setPreviewUrl(null)
    onMenuUploaded('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const isImage = previewUrl && (previewUrl.endsWith('.jpg') || previewUrl.endsWith('.jpeg') || previewUrl.endsWith('.png'))
  const isPDF = previewUrl && previewUrl.endsWith('.pdf')

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Full Happy Hour Menu (Optional)
      </label>
      <p className="text-xs text-gray-500 mb-3">
        Upload a PDF or image of your complete happy hour menu
      </p>

      {previewUrl ? (
        <div className="relative border-2 border-gray-200 rounded-lg p-4">
          {isImage ? (
            <img
              src={previewUrl}
              alt="Menu preview"
              className="w-full max-h-64 object-contain rounded"
            />
          ) : isPDF ? (
            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded">
              <FileText size={48} className="text-red-500" />
              <div className="flex-1">
                <p className="font-medium text-gray-900">PDF Menu Uploaded</p>
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  View PDF
                </a>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={removeMenu}
            className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
          >
            <X size={20} />
          </button>
        </div>
      ) : (
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="hidden"
            id="menu-upload"
          />
          <label
            htmlFor="menu-upload"
            className="cursor-pointer flex flex-col items-center"
          >
            <FileText size={48} className="text-gray-400 mb-4" />
            <span className="text-sm font-medium text-gray-700 mb-1">
              {uploading ? 'Uploading...' : 'Click to upload menu'}
            </span>
            <span className="text-xs text-gray-500">
              PDF, JPG, or PNG up to 10MB
            </span>
          </label>
        </div>
      )}

      {uploading && (
        <div className="mt-2">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '100%' }}></div>
          </div>
        </div>
      )}
    </div>
  )
}
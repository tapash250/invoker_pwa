import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { createClient, SupabaseClient } from '@supabase/supabase-js'

@Injectable()
export class StorageService {
  private supabase: SupabaseClient
  private bucket: string
  private readonly logger = new Logger(StorageService.name)

  constructor(private config: ConfigService) {
    this.supabase = createClient(
      this.config.get('SUPABASE_URL')!,
      this.config.get('SUPABASE_SERVICE_KEY')!,
      {
        auth: { persistSession: false }
      }
    )
    this.bucket = this.config.get('SUPABASE_STORAGE_BUCKET', 'invoker-documents')
  }

  /**
   * Upload file to Supabase Storage
   * Path pattern: company_id/document_type/filename.pdf
   * Example: abc-123/invoices/invoice-001.pdf
   */
  async uploadFile(
    companyId: string,
    documentType: string,
    filename: string,
    buffer: Buffer,
    contentType: string
  ): Promise<{ path: string; publicUrl: string }> {
    const path = `${companyId}/${documentType}/${filename}`

    const { data, error } = await this.supabase.storage
      .from(this.bucket)
      .upload(path, buffer, {
        contentType,
        upsert: true,
      })

    if (error) {
      this.logger.error(`Upload failed: ${error.message}`)
      throw new Error(`Storage upload failed: ${error.message}`)
    }

    const { data: urlData } = this.supabase.storage
      .from(this.bucket)
      .getPublicUrl(path)

    return {
      path: data.path,
      publicUrl: urlData.publicUrl,
    }
  }

  /**
   * Download file from Supabase Storage
   */
  async downloadFile(path: string): Promise<Buffer> {
    const { data, error } = await this.supabase.storage
      .from(this.bucket)
      .download(path)

    if (error) {
      this.logger.error(`Download failed: ${error.message}`)
      throw new Error(`Storage download failed: ${error.message}`)
    }

    const arrayBuffer = await data.arrayBuffer()
    return Buffer.from(arrayBuffer)
  }

  /**
   * Get signed URL for temporary access (expires in 1 hour by default)
   */
  async getSignedUrl(path: string, expiresIn = 3600): Promise<string> {
    const { data, error } = await this.supabase.storage
      .from(this.bucket)
      .createSignedUrl(path, expiresIn)

    if (error) {
      this.logger.error(`Signed URL failed: ${error.message}`)
      throw new Error(`Failed to create signed URL: ${error.message}`)
    }

    return data.signedUrl
  }

  /**
   * Delete file from Supabase Storage
   */
  async delete(path: string): Promise<void> {
    const { error } = await this.supabase.storage
      .from(this.bucket)
      .remove([path])

    if (error) {
      this.logger.error(`Delete failed: ${error.message}`)
      throw new Error(`Storage delete failed: ${error.message}`)
    }
  }

  /**
   * List files in a company directory
   */
  async listFiles(companyId: string, documentType?: string): Promise<string[]> {
    const prefix = documentType 
      ? `${companyId}/${documentType}/`
      : `${companyId}/`

    const { data, error } = await this.supabase.storage
      .from(this.bucket)
      .list(prefix)

    if (error) {
      this.logger.error(`List failed: ${error.message}`)
      throw new Error(`Storage list failed: ${error.message}`)
    }

    return data.map((file) => `${prefix}${file.name}`)
  }
}

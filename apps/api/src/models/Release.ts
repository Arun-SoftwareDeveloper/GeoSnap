import mongoose, { Schema, type Document } from 'mongoose';

export interface IReleaseDocument extends Document {
  product: 'GeoSnap';
  platform: 'android' | 'ios';
  channel: 'stable' | 'beta';
  version: string;
  versionCode: number;
  minimumOS: string;
  releaseDate: string;
  downloadUrl: string;
  sha256: string;
  fileSizeBytes: number;
  releaseNotes: string[];
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReleaseSchema = new Schema<IReleaseDocument>(
  {
    product: { type: String, required: true, enum: ['GeoSnap'], default: 'GeoSnap' },
    platform: { type: String, required: true, enum: ['android', 'ios'], index: true },
    channel: { type: String, required: true, enum: ['stable', 'beta'], index: true },
    version: { type: String, required: true },
    versionCode: { type: Number, required: true },
    minimumOS: { type: String, required: true },
    releaseDate: { type: String, required: true },
    downloadUrl: { type: String, required: true },
    sha256: { type: String, required: true },
    fileSizeBytes: { type: Number, required: true },
    releaseNotes: { type: [String], required: true },
    isApproved: { type: Boolean, required: true, default: false, index: true },
  },
  { timestamps: true },
);

ReleaseSchema.index({ platform: 1, versionCode: -1 }, { unique: true });

export const ReleaseModel =
  (mongoose.models.Release as mongoose.Model<IReleaseDocument> | undefined) ||
  mongoose.model<IReleaseDocument>('Release', ReleaseSchema);

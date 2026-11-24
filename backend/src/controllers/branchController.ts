import { Request, Response, NextFunction } from 'express';
import { Branch } from '../models/Branch';
import { AuthRequest } from '../middleware/authMiddleware';

export const getBranches = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const branches = await Branch.find({ isActive: true })
      .populate('managerId', 'firstName lastName email phone')
      .lean();

    res.status(200).json({
      success: true,
      count: branches.length,
      branches,
    });
  } catch (error) {
    next(error);
  }
};

export const getBranchById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const branch = await Branch.findById(id).populate('managerId', 'firstName lastName email phone');

    if (!branch) {
      res.status(404).json({ success: false, message: 'Branch not found' });
      return;
    }

    res.status(200).json({
      success: true,
      branch,
    });
  } catch (error) {
    next(error);
  }
};

export const createBranch = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, address, phone, workingHours, managerId } = req.body;
    const branch = await Branch.create({
      name,
      address,
      phone,
      workingHours,
      managerId: managerId || null,
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'Branch created successfully',
      branch,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBranch = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const branch = await Branch.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });

    if (!branch) {
      res.status(404).json({ success: false, message: 'Branch not found' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Branch updated successfully',
      branch,
    });
  } catch (error) {
    next(error);
  }
};

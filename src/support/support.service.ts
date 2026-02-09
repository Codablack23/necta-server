import { Injectable, NotFoundException } from '@nestjs/common';
import { IssueClass, IssuesQueryDto } from './support.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { IssueEntity } from 'src/entities/issues.entity';
import { Repository } from 'typeorm';
import { ResponseProvider } from 'src/providers/response.provider';
import { NewIssueStatus } from 'src/types';

@Injectable()
export class SupportService {
  constructor(
    @InjectRepository(IssueEntity)
    private readonly issuesRepo: Repository<IssueEntity>,
  ) {}

  async getIssues(issueQueryDto: IssuesQueryDto) {
    const page = issueQueryDto.page ?? 1;
    const limit = issueQueryDto.limit ?? 10;
    const skip = (page - 1) * limit;
    const status = issueQueryDto.status;

    const query = this.issuesRepo
      .createQueryBuilder('issue')
      .leftJoinAndSelect('issue.dispute', 'dispute')
      .leftJoinAndSelect('issue.user', 'user')
      .leftJoinAndSelect('issue.conversation', 'conversation')
      .skip(skip)
      .take(limit)
      .orderBy('issue.created_at', 'DESC');

    if (status) query.andWhere('issue.status = :status', { status });
    if (issueQueryDto.type && issueQueryDto.type !== IssueClass.ALL) {
      query.andWhere(
        issueQueryDto.type === IssueClass.ISSUE
          ? 'issue.dispute IS NULL'
          : 'issue.dispute IS NOT NULL',
      );
    }

    const [issues, total] = await query.getManyAndCount();

    // ✅ Pagination metadata
    const totalPages = Math.ceil(total / limit);

    return ResponseProvider.getSuccessResponse({
      message: 'issues retrieved successfully',
      data: {
        issues,
        pagination: {
          totalItems: total,
          currentPage: page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
    });
  }
  async getIssueDetails(id: string, userId: string) {
    console.log({ userId });

    const issueDetails = await this.issuesRepo.findOne({
      where: { id },
      relations: {
        user: {
          client_profile: true,
          contractor_profile: true,
          worker_profile: true,
        },
        conversation: true,
        dispute: {
          job_offer: {
            sender: {
              client_profile: true,
            },
            service: {
              contractor_profile: true,
              worker_profile: true,
            },
          },
        },
      },
    });

    if (!issueDetails) {
      throw new NotFoundException(
        ResponseProvider.getFailedResponse({
          message: 'issue not found',
        }),
      );
    }

    const issue = {
      ...issueDetails,

      // ✅ User always comes back clean
      user: issueDetails.user
        ? {
            id: issueDetails.user.id,
            email: issueDetails.user.email,

            // ✅ Profile is nested properly
            profile:
              issueDetails.user.client_profile ??
              issueDetails.user.contractor_profile ??
              issueDetails.user.worker_profile ??
              null,
          }
        : null,

      // ✅ Dispute formatted cleanly
      dispute: issueDetails.dispute
        ? {
            ...issueDetails.dispute,

            job_offer: issueDetails.dispute.job_offer
              ? {
                  ...issueDetails.dispute.job_offer,

                  // ✅ Sender formatted cleanly
                  sender: issueDetails.dispute.job_offer.sender
                    ? {
                        id: issueDetails.dispute.job_offer.sender.id,
                        email: issueDetails.dispute.job_offer.sender.email,

                        profile:
                          issueDetails.dispute.job_offer.sender
                            .client_profile ?? null,
                      }
                    : null,

                  // ✅ Service formatted cleanly
                  service: issueDetails.dispute.job_offer.service
                    ? {
                        id: issueDetails.dispute.job_offer.service.id,
                        email: issueDetails.dispute.job_offer.service.email,

                        profile:
                          issueDetails.dispute.job_offer.service
                            .contractor_profile ??
                          issueDetails.dispute.job_offer.service
                            .worker_profile ??
                          null,
                      }
                    : null,
                }
              : null,
          }
        : null,
    };

    return ResponseProvider.getSuccessResponse({
      message: 'issue retrieved successfully',
      data: {
        issue,
      },
    });
  }

  async getIssueStats() {
    const statuses = {
      opened_issues: NewIssueStatus.OPEN,
      active_issues: NewIssueStatus.IN_PROGRESS,
      closed_issues: NewIssueStatus.CLOSED,
    };

    const counts = await Promise.all(
      Object.values(statuses).map((status) =>
        this.issuesRepo.count({ where: { status } }),
      ),
    );

    // Map results back to keys
    const data = Object.keys(statuses).reduce(
      (acc, key, index) => {
        acc[key] = counts[index];
        return acc;
      },
      {} as Record<string, number>,
    );

    return ResponseProvider.getSuccessResponse({
      message: 'issues retrieved successfully',
      data,
    });
  }
}

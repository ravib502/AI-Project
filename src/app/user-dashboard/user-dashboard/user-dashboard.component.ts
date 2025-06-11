import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-project-dashboard',
  templateUrl: './user-dashboard.component.html',
  styleUrls: ['./user-dashboard.component.css'],
  imports: [FormsModule,CommonModule]
})
export class UserDashboardComponent implements OnInit {
  projects: {
    name: string;
    description: string;
    start: Date;
    end: Date;
    status: string;
  }[] = [
    {
      name: 'AI Integration',
      description: 'Integrate AI modules',
      start: new Date('2024-06-01T05:30:00'),
      end: new Date('2024-12-31T05:30:00'),
      status: 'In Progress'
    },
    {
      name: 'UI Redesign',
      description: 'Frontend overhaul',
      start: new Date('2024-01-10T05:30:00'),
      end: new Date('2024-04-30T05:30:00'),
      status: 'Completed'
    },
    {
      name: 'API Migration',
      description: 'Refactor backend to microservices',
      start: new Date('2024-03-15T05:30:00'),
      end: new Date('2024-09-30T05:30:00'),
      status: 'Pending'
    },
    {
      name: 'Database Optimization',
      description: 'Improve database performance',
      start: new Date('2024-02-01T05:30:00'),
      end: new Date('2024-07-15T05:30:00'),
      status: 'In Progress'
    },
    {
      name: 'Security Audit',
      description: 'Conduct security assessment',
      start: new Date('2024-04-20T05:30:00'),
      end: new Date('2024-08-30T05:30:00'),
      status: 'Pending'
    },
    {
      name: 'Mobile App Launch',
      description: 'Release new mobile application',
      start: new Date('2024-05-05T05:30:00'),
      end: new Date('2024-11-20T05:30:00'),
      status: 'In Progress'
    }
 
  ];

  searchTerm = '';
  selectedStatus = '';
  filteredProjects: {
    name: string;
    description: string;
    start: Date;
    end: Date;
    status: string;
  }[] = [...this.projects];
  paginatedProjects: {
    name: string;
    description: string;
    start: Date;
    end: Date;
    status: string;
  }[] = [];

  currentPage = 1;
  itemsPerPage = 5;
  pageOptions = [5, 10, 25];

  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  availableStatuses = ['Completed', 'In Progress', 'Pending'];

  ngOnInit() {
    this.filterProjects();
  }

  filterProjects() {
    this.filteredProjects = this.projects.filter(project =>
      (project.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        project.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        project.status.toLowerCase().includes(this.searchTerm.toLowerCase())) &&
      (this.selectedStatus ? project.status === this.selectedStatus : true)
    );

    if (this.sortColumn) {
      this.sortProjects();
    }

    this.currentPage = 1;
    this.paginate();
  }

  sortBy(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.sortProjects();
    this.paginate();
  }

  sortProjects() {
    this.filteredProjects.sort((a:any, b:any) => {
      const aValue = a[this.sortColumn];
      const bValue = b[this.sortColumn];

      if (aValue instanceof Date && bValue instanceof Date) {
        return this.sortDirection === 'asc'
          ? aValue.getTime() - bValue.getTime()
          : bValue.getTime() - aValue.getTime();
      }

      const strA = aValue.toString().toLowerCase();
      const strB = bValue.toString().toLowerCase();
      

      return this.sortDirection === 'asc'
        ? strA.localeCompare(strB)
        : strB.localeCompare(strA);
    });
  }

  get totalPages() {
    return Math.ceil(this.filteredProjects.length / this.itemsPerPage);
  }

  get totalPagesArray() {
    return Array(this.totalPages).fill(0).map((_, i) => i + 1);
  }

  get startIndex() {
    return (this.currentPage - 1) * this.itemsPerPage;
  }

  get endIndex() {
    return Math.min(this.startIndex + this.itemsPerPage, this.filteredProjects.length);
  }

  paginate() {
    this.paginatedProjects = this.filteredProjects.slice(this.startIndex, this.endIndex);
  }

  goToPage(page: number) {
    this.currentPage = page;
    this.paginate();
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.paginate();
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.paginate();
    }
  }

  getStatusClass(status: string): string {
    return {
      'Completed': 'status-completed',
      'In Progress': 'status-inprogress',
      'Pending': 'status-pending'
    }[status] || '';
  }
}

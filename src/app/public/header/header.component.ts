import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-public-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class PublicHeaderComponent {
  @Input() username: string = 'User';
  @Input() profileImageUrl: string = 'assets/images/default-avatar.webp';
  @Output() actionSelected = new EventEmitter<string>();

  showProfileDropdown = false;

  constructor(private router: Router) {}

  toggleProfileDropdown(): void {
    this.showProfileDropdown = !this.showProfileDropdown;
  }

  onProfileAction(action: string): void {
    this.showProfileDropdown = false;
    // Emit to parent if it wants to handle; otherwise provide sensible defaults
    this.actionSelected.emit(action);
    // Optional: provide default navigation if parent doesn't handle
    switch (action) {
      case 'edit-profile':
        this.router.navigate(['/profile']);
        break;
      case 'appointments':
        this.router.navigate(['/appointments']);
        break;
      case 'my-appointments':
        this.router.navigate(['/my-appointments']);
        break;
      case 'medical-records':
        this.router.navigate(['/medical-records']);
        break;
      case 'prescriptions':
        this.router.navigate(['/prescriptions']);
        break;
      case 'logout':
        sessionStorage.removeItem('auth_token');
        sessionStorage.removeItem('user_id');
        this.router.navigate(['/login']);
        break;
    }
  }

  handleImageError(): void {
    this.profileImageUrl = 'assets/images/default-avatar.webp';
  }
}



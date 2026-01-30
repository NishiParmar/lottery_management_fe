import { Pipe, PipeTransform } from "@angular/core";
import { PermissionService } from "../service/permission.service";

@Pipe({ name: 'hasRole' })
export class HasRolePipe implements PipeTransform {
  constructor(private permissionService: PermissionService) {}

  transform(roleKey: string): boolean {
    return this.permissionService.hasRole(roleKey);
  }
}

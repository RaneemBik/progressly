import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, UserPlus, Shield, ShieldAlert, User } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Button } from '../ui/Button';
import { InviteMemberModal } from './InviteMemberModal';
export function MemberList() {
  const { state } = useStore();
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  if (!state.currentProject) return null;
  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return <ShieldAlert className="w-4 h-4 text-brand-warning" />;
      case 'admin':
        return <Shield className="w-4 h-4 text-brand-highlight" />;
      default:
        return <User className="w-4 h-4 text-brand-muted" />;
    }
  };
  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'owner':
        return 'bg-brand-warning/10 text-brand-warning border-brand-warning/20';
      case 'admin':
        return 'bg-brand-highlight/10 text-brand-highlight border-brand-highlight/20';
      default:
        return 'bg-brand-surface text-brand-muted border-brand-border';
    }
  };
  return (
    <div className="glass-panel rounded-xl border border-brand-border h-full flex flex-col">
      <div className="p-4 border-b border-brand-border flex items-center justify-between">
        <h3 className="font-semibold text-white flex items-center">
          <Users className="w-5 h-5 mr-2 text-brand-accent" />
          Team Members
        </h3>
        <span className="bg-brand-surface text-xs px-2 py-1 rounded-full text-brand-muted border border-brand-border">
          {state.members.length}
        </span>
      </div>

      <div className="p-4 flex-grow overflow-y-auto space-y-3">
        {state.members.map((member, index) =>
        <motion.div
          key={member.id}
          initial={{
            opacity: 0,
            x: 20
          }}
          animate={{
            opacity: 1,
            x: 0
          }}
          transition={{
            delay: index * 0.05
          }}
          className="flex items-center justify-between p-3 rounded-lg hover:bg-brand-surface/50 transition-colors border border-transparent hover:border-brand-border">
          
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="w-10 h-10 rounded-full bg-brand-dark border border-brand-border flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-medium text-brand-highlight">
                  {member.userName.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {member.userName}
                </p>
                <p className="text-xs text-brand-muted truncate">
                  {member.userEmail}
                </p>
              </div>
            </div>
            <div
            className={`flex items-center px-2 py-1 rounded text-xs border ${getRoleBadgeColor(member.role)}`}>
            
              {getRoleIcon(member.role)}
              <span className="ml-1 capitalize hidden sm:inline-block">
                {member.role}
              </span>
            </div>
          </motion.div>
        )}
      </div>

      <div className="p-4 border-t border-brand-border">
        <Button
          fullWidth
          variant="outline"
          icon={<UserPlus className="w-4 h-4" />}
          onClick={() => setIsInviteModalOpen(true)}>
          
          Invite Member
        </Button>
      </div>

      <InviteMemberModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        projectId={state.currentProject.id} />
      
    </div>);

}